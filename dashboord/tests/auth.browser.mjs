// Run from dashboord with Node 24 and Chrome. No external accounts are contacted.
import assert from 'node:assert/strict';
import { randomUUID } from 'node:crypto';
import { createRequire } from 'node:module';
import { mock } from 'node:test';
import { setTimeout as delay } from 'node:timers/promises';
import { chromium } from 'playwright-core';
import { build } from 'vite';

const backend = createRequire(new URL('../../backend/package.json', import.meta.url));
const express = backend('express');
const cookieParser = backend('cookie-parser');
const email = 'admin@example.test';
process.env.NODE_ENV = 'test';
process.env.ADMIN_EMAIL = email;
process.env.JWT_SECRET = randomUUID();
process.env.JWT_EXPIRES_IN = '12h';

const values = new Map();
const redis = {
  get: key => values.get(key),
  set(key, value, options) {
    if (options.nx && values.has(key)) return null;
    assert.equal(options.ex, options.nx ? 60 : 300);
    values.set(key, value);
    return 'OK';
  },
  del: key => values.delete(key),
  ttl: key => values.has(key) ? 60 : -2,
  eval(_script, [key, cooldown], [hash, match]) {
    const entry = values.get(key);
    if (!entry || entry.hash !== hash) return -1;
    if (match === 'yes') {
      values.delete(key);
      values.delete(cooldown);
      return -2;
    }
    if (--entry.attempts === 0) values.delete(key);
    return entry.attempts;
  },
};
let mail;
mock.module('../../backend/config/redis.js', { exports: { default: redis } });
mock.module('../../backend/config/mail.js', {
  exports: {
    FROM_EMAIL: 'no-reply@example.test',
    default: { sendMail(message) { mail = message; } },
  },
});
const { default: router } = await import('../../backend/routes/auth.routes.js');
const { requireAdminAuth, readAdminSession } = await import('../../backend/middlewares/auth.middleware.js');
const { sendOTP, verifyOTP } = await import('../../backend/services/otp.service.js');
const previousSession = backend('jsonwebtoken').sign({ email, role: 'admin' }, process.env.JWT_SECRET);
assert.throws(() => readAdminSession(previousSession));
await sendOTP(email);
const initialCode = mail.subject.split(' ')[0];
for (let attempt = 0; attempt < 5; attempt++) {
  const result = await verifyOTP(email, initialCode === '0000' ? '0001' : '0000');
  assert.equal(result.status, 401);
}
assert.equal((await verifyOTP(email, initialCode)).status, 400);
assert.equal((await sendOTP(email)).status, 429);
console.log('PASS previous session rejection and five-attempt limit');
const app = express();
let blockCookie = false;
app.use(express.json(), cookieParser());
app.use('/api/auth', (req, res, next) => {
  if (blockCookie) res.cookie = () => res;
  next();
}, router);
app.get(['/api/analytics/summary', '/api/finance'], requireAdminAuth, (_req, res) => {
  res.json({ success: true, data: {} });
});
const built = await build({
  define: { 'import.meta.env.VITE_BACKEND_URL': JSON.stringify('/api') },
  build: { write: false }, logLevel: 'error',
});
for (const file of built.output) {
  if (file.fileName === 'index.html') continue;
  app.get('/' + file.fileName, (_req, res) =>
    res.type(file.fileName.split('.').pop()).send(file.code ?? file.source));
}
app.use(express.static('public'));
app.get(['/', '/login', '/finance'], (_req, res) =>
  res.type('html').send(built.output.find(file => file.fileName === 'index.html').source));
const server = app.listen(0, '127.0.0.1');
await new Promise(resolve => server.once('listening', resolve));
const origin = 'http://127.0.0.1:' + server.address().port;
const failures = [];
let browser;

async function flow(mode) {
  values.clear();
  mail = null;
  blockCookie = mode === 'blocked';
  const page = await browser.newPage({
    viewport: mode === 'mobile' ? { width: 390, height: 844 } : { width: 1366, height: 760 },
    reducedMotion: mode === 'mobile' ? 'reduce' : 'no-preference',
  });
  page.setDefaultTimeout(20000);
  page.on('pageerror', err => failures.push(err.message));
  await page.route('**/*', route =>
    route.request().url().startsWith(origin + '/') ? route.continue() : route.abort());
  const shot = async label => {
    if (!process.env.AUTH_CAPTURES) return;
    await delay(850);
    await page.screenshot({ path: process.env.AUTH_CAPTURES + '/' + mode + '-' + label + '.png' });
  };
  await page.goto(origin + '/finance');
  await page.waitForURL(origin + '/login');
  await page.locator('#email').waitFor();
  assert.equal(await page.locator('input[type=password]').count(), 0);
  assert.equal(await page.locator('.login-brand img').getAttribute('src'), '/rehman-logo.webp');
  assert.equal(await page.locator('.login-brand').innerText(), 'Rehman');
  if (mode === 'desktop' || mode === 'mobile') await shot('login');
  const submit = page.locator('.submit-btn');
  const field = page.locator('#otp');
  const alert = page.getByRole('alert');
  if (mode === 'desktop') {
    await page.locator('#email').fill('other@example.test');
    await submit.click();
    await alert.getByText(/does not have admin access/).waitFor();
    assert.equal(mail, null);
  }
  await page.locator('#email').fill(email.toUpperCase());
  await submit.click();
  await field.waitFor();
  assert.equal(await page.locator('.code-entry span').count(), 4);
  assert.equal(await page.locator('.code-actions button').isDisabled(), true);
  assert.equal(mail.to, email);
  const code = mail.subject.split(' ')[0];
  assert.match(code, /^\d{4}$/);
  assert.ok(mail.html.includes(code) && mail.text.includes(code));
  assert.ok(mail.html.includes('Rehman') && mail.attachments[0].cid === 'rehman-logo');
  assert.equal(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth), true);
  const send = data => page.request.post(origin + '/api/auth/send-otp', { data });
  const verify = otp => page.request.post(origin + '/api/auth/verify-otp', { data: { email, otp } });
  if (mode === 'desktop') {
    assert.equal((await send({ email })).status(), 429);
    await field.fill(code === '0000' ? '0001' : '0000');
    await alert.getByText(/4 attempts left/).waitFor();
    assert.equal(await page.locator('.code-entry[data-invalid=true]').count(), 1);
  }
  if (mode === 'mobile') {
    const paste = text => field.evaluate((el, value) => {
      const data = new DataTransfer();
      data.setData('text/plain', value);
      el.dispatchEvent(new ClipboardEvent('paste', { clipboardData: data, bubbles: true, cancelable: true }));
    }, text);
    await paste('123456');
    await alert.getByText(/Use the 4-digit code/).waitFor();
    await paste(code.slice(0, 2) + ' ' + code.slice(2));
  } else {
    if (mode === 'expired') values.clear();
    await field.fill(code);
  }
  if (mode === 'expired' || mode === 'blocked') {
    await alert.getByText(mode === 'expired' ? /Code expired/ : /Session not confirmed/).waitFor();
    assert.equal(page.url(), origin + '/login');
    await page.close();
    return;
  }
  if (mode === 'desktop') {
    await page.locator('.cg-stage').waitFor({ state: 'attached' });
    assert.equal((await verify(code)).status(), 400);
  }
  await page.waitForURL(origin + '/');
  await page.locator('[inert]').waitFor({ state: 'detached' });
  await page.locator('.adm-analytics').waitFor();
  assert.ok((await page.context().cookies()).some(c => c.name === 'rehman_admin_token' && c.httpOnly));
  await page.reload();
  await page.locator('.adm-analytics').waitFor();
  await page.locator('.adm-topbar__out-btn').click();
  await page.waitForURL(origin + '/login');
  assert.equal((await page.request.get(origin + '/api/auth/status')).status(), 401);
  await page.close();
}
try {
  browser = await chromium.launch({ channel: 'chrome', headless: true });
  for (const mode of ['desktop','mobile','blocked','expired']) {
    await flow(mode);
    console.log('PASS', mode);
  }
  assert.deepEqual(failures, []);
} finally {
  await browser?.close();
  server.close();
}
