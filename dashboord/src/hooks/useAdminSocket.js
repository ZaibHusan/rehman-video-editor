import { useEffect, useEffectEvent } from 'react';
import { io } from 'socket.io-client';
import { resolveBackendUrl } from '../api/axiosInstance.js';

export function useAdminSocket({ enabled, onAnalyticsNew, onFinanceUpdated, onCmsUpdated }) {
  const refresh = useEffectEvent(() => {
    if (document.hidden || !navigator.onLine) return;
    if (window.location.pathname.startsWith('/finance')) onFinanceUpdated?.();
    else if (window.location.pathname === '/') onAnalyticsNew?.();
  });
  const analytics = useEffectEvent((event) => onAnalyticsNew?.(event));
  const finance = useEffectEvent((event) => onFinanceUpdated?.(event));
  const cms = useEffectEvent((event) => onCmsUpdated?.(event));

  useEffect(() => {
    if (!enabled) return undefined;

    // Serverless instances do not share the in-memory Socket.IO room.
    // Only refresh the visible report, never overwrite an open CMS draft.
    if (import.meta.env.PROD) {
      const timer = window.setInterval(refresh, 30000);
      document.addEventListener('visibilitychange', refresh);
      window.addEventListener('online', refresh);
      return () => {
        window.clearInterval(timer);
        document.removeEventListener('visibilitychange', refresh);
        window.removeEventListener('online', refresh);
      };
    }

    const apiBase = resolveBackendUrl();
    const socketOrigin = apiBase.replace(/\/api\/?$/, '');

    const socket = io(socketOrigin, {
      withCredentials: true,
      transports: ['websocket', 'polling'],
    });

    socket.on('analytics:new', analytics);
    socket.on('finance:updated', finance);
    socket.on('cms:updated', cms);

    return () => {
      socket.disconnect();
    };
  }, [enabled]);
}
