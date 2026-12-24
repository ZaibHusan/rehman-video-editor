import api from './axiosInstance.js';

export const getPublicPortfolioApi = () => api.get('/cms/public');
export const trackAnalyticsEventApi = (payload) => api.post('/analytics/track', payload);
