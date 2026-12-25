import api from './axiosInstance.js';

export const getPublicPortfolioApi = (signal) => api.get('/cms/public', { signal });
export const trackAnalyticsEventApi = (payload) => api.post('/analytics/track', payload);
