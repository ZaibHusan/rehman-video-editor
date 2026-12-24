import api from './axiosInstance.js';

export const getAnalyticsSummaryApi = () => api.get('/analytics/summary');
