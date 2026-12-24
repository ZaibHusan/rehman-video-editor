import { useCallback, useEffect, useRef } from 'react';
import { trackAnalyticsEventApi } from '../api/portfolioApi.js';
import { getVisitorSessionId } from '../utils/whatsapp.js';

export function useAnalytics() {
  const trackedViewRef = useRef(false);

  const trackEvent = useCallback((eventType, label = '', niche = '') => {
    const payload = {
      eventType,
      label,
      niche,
      sessionId: getVisitorSessionId(),
      path: typeof window !== 'undefined' ? window.location.pathname : '/',
    };
    trackAnalyticsEventApi(payload).catch(() => {});
  }, []);

  useEffect(() => {
    if (!trackedViewRef.current) {
      trackedViewRef.current = true;
      trackEvent('page_view', 'Home Portfolio');
    }
  }, [trackEvent]);

  return { trackEvent };
}
