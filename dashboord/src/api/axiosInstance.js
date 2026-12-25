import axios from 'axios';
import { store } from '../redux/Store.js';
import { clearAuth } from '../redux/authSlice.js';

function normalizeApiBase(rawUrl) {
  const clean = String(rawUrl || 'http://localhost:9000/api').trim().replace(/\/+$/, '');
  return clean.endsWith('/api') ? clean : `${clean}/api`;
}

export function resolveBackendUrl() {
  // Vercel's rewrite keeps the HttpOnly cookie on the dashboard origin.
  if (import.meta.env.PROD) return '/api';
  const envUrl = normalizeApiBase(import.meta.env.VITE_BACKEND_URL);
  if (typeof window !== 'undefined') {
    const host = window.location.hostname;
    if (
      host &&
      host !== 'localhost' &&
      host !== '127.0.0.1' &&
      /^https?:\/\/(localhost|127\.0\.0\.1)(:\d+)?/i.test(envUrl)
    ) {
      return envUrl.replace(/\/\/(localhost|127\.0\.0\.1)/i, `//${host}`);
    }
  }
  return envUrl;
}

const api = axios.create({
  baseURL: resolveBackendUrl(),
  withCredentials: true,
  timeout: 15000,
  headers: { Accept: 'application/json' },
});

api.interceptors.request.use((config) => {
  if (config.data instanceof FormData) {
    config.headers.delete('Content-Type');
    config.timeout = 180000;
  }
  return config;
});

api.interceptors.response.use(
  response => response,
  error => {
    if (error.response?.status === 401 && !error.config?.url?.startsWith('/auth/')) {
      store.dispatch(clearAuth());
    }
    return Promise.reject(error);
  }
);

export default api;
