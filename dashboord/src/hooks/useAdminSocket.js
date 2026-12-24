import { useEffect } from 'react';
import { io } from 'socket.io-client';
import { resolveBackendUrl } from '../api/axiosInstance.js';

export function useAdminSocket({ enabled, onAnalyticsNew, onFinanceUpdated, onCmsUpdated }) {
  useEffect(() => {
    if (!enabled) return undefined;

    const apiBase = resolveBackendUrl();
    const socketOrigin = apiBase.replace(/\/api\/?$/, '');

    const socket = io(socketOrigin, {
      withCredentials: true,
      transports: ['websocket', 'polling'],
    });

    if (onAnalyticsNew) socket.on('analytics:new', onAnalyticsNew);
    if (onFinanceUpdated) socket.on('finance:updated', onFinanceUpdated);
    if (onCmsUpdated) socket.on('cms:updated', onCmsUpdated);

    return () => {
      socket.disconnect();
    };
  }, [enabled, onAnalyticsNew, onFinanceUpdated, onCmsUpdated]);
}
