import assert from 'node:assert/strict';
import { execFile } from 'node:child_process';
import { promisify } from 'node:util';
import test from 'node:test';

const execFileAsync = promisify(execFile);

const HOSTED_ENV = {
  ...process.env,
  VERCEL: '1',
  NODE_ENV: 'production',
  MONGO_URI: 'mongodb+srv://user:pass@cluster.mongodb.net/rehman_portfolio',
  JWT_SECRET: 'strong-production-jwt-secret-key-2026',
  ADMIN_EMAIL: 'admin@example.com',
  FRONTEND_URL: 'https://rehman-portfolio.vercel.app/',
  ADMIN_URL: 'https://rehman-dashboard.vercel.app',
  CLOUDINARY_CLOUD_NAME: 'demo-cloud',
  CLOUDINARY_API_KEY: '123456',
  CLOUDINARY_API_SECRET: 'secret-xyz',
  UPSTASH_REDIS_REST_URL: 'https://demo.upstash.io',
  UPSTASH_REDIS_REST_TOKEN: 'token-xyz',
  GMAIL_USER: 'admin@example.com',
  GMAIL_APP_PASSWORD: 'abcd efgh ijkl mnop',
};

test('hosted runtime validates required Vercel env vars and origins', async () => {
  const script = `
    import assert from 'node:assert/strict';
    import { hosted, missingConfiguration, parseOriginList } from './config/runtime.js';

    assert.equal(hosted, true);
    assert.deepEqual(missingConfiguration(), []);
    assert.deepEqual(
      parseOriginList('https://a.vercel.app/, https://b.vercel.app'),
      ['https://a.vercel.app', 'https://b.vercel.app']
    );

    process.env.FRONTEND_URL = 'http://insecure.example.com';
    process.env.JWT_SECRET = 'replace_with_strong_random_secret';
    const missing = missingConfiguration();
    assert.ok(missing.includes('FRONTEND_URL'));
    assert.ok(missing.includes('JWT_SECRET'));
  `;
  await execFileAsync(process.execPath, ['--input-type=module', '-e', script], {
    cwd: new URL('..', import.meta.url),
    env: HOSTED_ENV,
  });
});

test('hosted Express app reuses cold-start DB connection, recovers after failure, and enforces subdomain CORS', async () => {
  const script = `
    import assert from 'node:assert/strict';
    import http from 'node:http';
    import mongoose from 'mongoose';
    import { mock } from 'node:test';
    import { SiteContent } from './models/SiteContent.model.js';

    let connectCalls = 0;
    let shouldFailFirst = true;
    let fakeReadyState = 0;

    Object.defineProperty(mongoose.connection, 'readyState', {
      get: () => fakeReadyState,
      configurable: true,
    });

    mock.method(mongoose, 'connect', async () => {
      connectCalls += 1;
      if (shouldFailFirst) {
        shouldFailFirst = false;
        throw new Error('Transient Atlas cold-start timeout');
      }
      await new Promise((r) => setTimeout(r, 25));
      fakeReadyState = 1;
      return mongoose;
    });
    mock.method(SiteContent, 'init', async () => {});
    mock.method(SiteContent, 'updateOne', async () => ({ acknowledged: true }));

    const { default: app } = await import('./index.js');
    const { appendLocalUploadChunk } = await import('./utils/cloudinary.util.js');

    await assert.rejects(
      appendLocalUploadChunk({
        uploadId: 'rehman-test-upload-123',
        chunkBuffer: Buffer.from('abc'),
        startByte: 0,
        totalBytes: 3,
        mimeType: 'video/mp4',
      }),
      { statusCode: 400 }
    );

    const server = http.createServer(app);
    await new Promise((resolve) => server.listen(0, '127.0.0.1', resolve));
    const base = 'http://127.0.0.1:' + server.address().port;

    try {
      // 1. First request fails DB init -> 503
      const failRes = await fetch(base + '/api/health');
      assert.equal(failRes.status, 503);
      assert.equal(connectCalls, 1);

      // 2. Concurrent requests share a single recovered DB connection
      const [r1, r2, r3] = await Promise.all([
        fetch(base + '/'),
        fetch(base + '/health', { headers: { Origin: 'https://rehman-portfolio.vercel.app' } }),
        fetch(base + '/api/health', { headers: { Origin: 'https://rehman-dashboard.vercel.app' } }),
      ]);
      assert.equal(r1.status, 200);
      assert.equal(r2.status, 200);
      assert.equal(r3.status, 200);
      assert.equal(r2.headers.get('access-control-allow-origin'), 'https://rehman-portfolio.vercel.app');
      assert.equal(r3.headers.get('access-control-allow-origin'), 'https://rehman-dashboard.vercel.app');
      assert.equal(connectCalls, 2);

      // 3. Unauthorized cross-origin domain is blocked
      const blocked = await fetch(base + '/api/health', {
        headers: { Origin: 'https://evil-site.vercel.app' },
      });
      assert.equal(blocked.status, 403);
    } finally {
      server.close();
    }
  `;
  await execFileAsync(process.execPath, ['--input-type=module', '-e', script], {
    cwd: new URL('..', import.meta.url),
    env: HOSTED_ENV,
  });
});

test('dashboard vercel.ts builds same-origin /api proxy rewrites with or without /api suffix', async () => {
  const vercelTsUrl = new URL('../../dashboord/vercel.ts', import.meta.url).href;
  for (const backendInput of [
    'https://rehman-backend.vercel.app',
    'https://rehman-backend.vercel.app/',
    'https://rehman-backend.vercel.app/api',
    'https://rehman-backend.vercel.app/api/',
  ]) {
    const { stdout } = await execFileAsync(
      process.execPath,
      [
        '--input-type=module',
        '-e',
        `const { config } = await import(${JSON.stringify(vercelTsUrl)}); console.log(JSON.stringify(config));`,
      ],
      {
        env: {
          ...process.env,
          VITE_BACKEND_URL: backendInput,
          VITE_PUBLIC_SITE_URL: 'https://rehman-portfolio.vercel.app/',
        },
      }
    );
    const parsed = JSON.parse(stdout.trim());
    assert.equal(parsed.rewrites[0].source, '/api/:path*');
    assert.equal(parsed.rewrites[0].destination, 'https://rehman-backend.vercel.app/api/:path*');
    assert.equal(parsed.rewrites[1].destination, '/index.html');
  }
});
