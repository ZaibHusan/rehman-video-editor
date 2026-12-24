import axios from 'axios';
import { store } from '../redux/Store.js';
import { clearAuth } from '../redux/authSlice.js';

export function resolveBackendUrl() {
  const envUrl = import.meta.env.VITE_BACKEND_URL || 'http://localhost:9000/api';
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
