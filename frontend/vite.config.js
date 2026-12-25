import react from '@vitejs/plugin-react';
import { defineConfig } from 'vite';

const rawBackendUrl = (process.env.VITE_BACKEND_URL || '').trim();
if (process.env.VERCEL === '1' && !/^https:\/\/[a-z0-9.-]+(\/api)?\/?$/i.test(rawBackendUrl)) {
  throw new Error('Set VITE_BACKEND_URL to the HTTPS backend URL (e.g. https://your-backend.vercel.app/api).');
}

export default defineConfig({
  plugins: [react()],
  server: {
    port: 5173,
    host: true,
  },
});
