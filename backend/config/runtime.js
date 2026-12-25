export const hosted = process.env.VERCEL === '1' || process.env.NODE_ENV === 'production';

export function parseOriginList(raw) {
  return String(raw || '')
    .split(',')
    .map((item) => item.trim().replace(/\/+$/, ''))
    .filter(Boolean);
}

export function missingConfiguration() {
  const required = ['MONGO_URI', 'JWT_SECRET', 'ADMIN_EMAIL'];
  if (hosted) {
    required.push(
      'FRONTEND_URL',
      'ADMIN_URL',
      'CLOUDINARY_CLOUD_NAME',
      'CLOUDINARY_API_KEY',
      'CLOUDINARY_API_SECRET',
      'UPSTASH_REDIS_REST_URL',
      'UPSTASH_REDIS_REST_TOKEN'
    );
    if (!process.env.SMTP_USER) required.push('GMAIL_USER');
    if (!process.env.SMTP_PASS) required.push('GMAIL_APP_PASSWORD');
  }

  const missing = new Set(required.filter((key) => !process.env[key]?.trim()));

  if (hosted) {
    for (const key of ['FRONTEND_URL', 'ADMIN_URL']) {
      const origins = parseOriginList(process.env[key]);
      if (!origins.length || origins.some((url) => !/^https:\/\/[a-z0-9.-]+$/i.test(url))) {
        missing.add(key);
      }
    }
    if (process.env.JWT_SECRET === 'replace_with_strong_random_secret') {
      missing.add('JWT_SECRET');
    }
  }

  return Array.from(missing);
}
