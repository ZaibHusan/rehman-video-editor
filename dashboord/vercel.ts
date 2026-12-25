// The browser always calls its own origin so HttpOnly auth cookies remain
// first-party across separate *.vercel.app project domains.
const rawBackend = process.env.VITE_BACKEND_URL?.trim().replace(/\/+$/, '');
const api = rawBackend && !rawBackend.endsWith('/api') ? `${rawBackend}/api` : rawBackend;

if (!api || !/^https:\/\/[a-z0-9.-]+\/api$/i.test(api)) {
  throw new Error('Set VITE_BACKEND_URL to the HTTPS backend URL (e.g. https://your-backend.vercel.app/api).');
}

const publicSite = process.env.VITE_PUBLIC_SITE_URL?.trim().replace(/\/+$/, '');
if (!publicSite || !/^https:\/\/[a-z0-9.-]+$/i.test(publicSite)) {
  throw new Error('Set VITE_PUBLIC_SITE_URL to the HTTPS portfolio origin (e.g. https://your-portfolio.vercel.app).');
}

export const config = {
  framework: 'vite',
  buildCommand: 'npm run build',
  outputDirectory: 'dist',
  rewrites: [
    { source: '/api/:path*', destination: `${api}/:path*` },
    { source: '/(.*)', destination: '/index.html' },
  ],
};
