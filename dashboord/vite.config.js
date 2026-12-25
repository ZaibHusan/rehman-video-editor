import react from '@vitejs/plugin-react';
import { defineConfig, loadEnv } from 'vite';

export default defineConfig(({ mode }) => {
  const rawBackend = (loadEnv(mode, process.cwd()).VITE_BACKEND_URL || '').trim();
  const proxyTarget = /^https?:\/\//i.test(rawBackend)
    ? new URL(rawBackend).origin
    : 'http://localhost:9000';

  return {
    preview: {
      proxy: {
        '/api': proxyTarget,
      },
    },
    plugins: [react()],
    server: {
      port: 5174,
      host: true,
    },
  };
});
