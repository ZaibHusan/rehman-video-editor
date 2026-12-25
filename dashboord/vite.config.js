import react from '@vitejs/plugin-react';
import { defineConfig, loadEnv } from 'vite';

export default defineConfig(({ mode }) => ({
  preview: {
    proxy: {
      '/api': new URL(loadEnv(mode, process.cwd()).VITE_BACKEND_URL || 'http://localhost:9000/api').origin,
    },
  },
  plugins: [react()],
  server: {
    port: 5174,
    host: true,
  },
}));
