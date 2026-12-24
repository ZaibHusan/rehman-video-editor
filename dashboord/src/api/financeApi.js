import api from './axiosInstance.js';

export const getFinanceDashboardApi = () => api.get('/finance');
export const createFinanceRecordApi = (payload) => api.post('/finance', payload);
export const updateFinanceRecordApi = (id, payload) => api.put(`/finance/${id}`, payload);
export const recordPaymentApi = (id, payload) => api.post(`/finance/${id}/payments`, payload);
export const addVideosApi = (id, payload) => api.post(`/finance/${id}/videos`, payload);
export const deleteFinanceRecordApi = (id) => api.delete(`/finance/${id}`);
