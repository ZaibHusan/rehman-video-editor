import axios from 'axios';

function normalizeApiBase(rawUrl) {
  const clean = String(rawUrl || 'http://localhost:9000/api').trim().replace(/\/+$/, '');
  return clean.endsWith('/api') ? clean : `${clean}/api`;
}

function resolveBackendUrl() {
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
  withCredentials: false,
  timeout: 15000,
  headers: { Accept: 'application/json' },
});

api.interceptors.request.use((config) => {
  if (config.data instanceof FormData) {
    config.headers.delete('Content-Type');
  }
  return config;
});

export default api;
