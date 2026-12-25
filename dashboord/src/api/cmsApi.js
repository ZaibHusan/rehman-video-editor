import api from './axiosInstance.js';

function withProgress(onProgress) {
  if (typeof onProgress !== 'function') return {};
  return {
    onUploadProgress: (evt) => {
      if (!evt.total) return;
      const pct = Math.min(95, Math.max(1, Math.round((evt.loaded / evt.total) * 90)));
      onProgress(pct);
    },
  };
}

export const getAdminCmsApi = () => api.get('/cms/admin');
export const updateSiteContentApi = (payload) => api.put('/cms/site-content', payload);

export const getUploadSignatureApi = (payload) => api.post('/cms/upload-signature', payload);
export const cleanupDraftUploadApi = (payload) => api.post('/cms/upload-cleanup', payload);

export const uploadCmsMediaApi = (formData, onProgress) =>
  api.post('/cms/upload', formData, withProgress(onProgress));

export const createReelApi = (data, onProgress) =>
  api.post('/cms/reels', data, withProgress(onProgress));
export const updateReelApi = (id, data, onProgress) =>
  api.put(`/cms/reels/${id}`, data, withProgress(onProgress));
export const deleteReelApi = (id) => api.delete(`/cms/reels/${id}`);

export const createViralApi = (data, onProgress) =>
  api.post('/cms/viral', data, withProgress(onProgress));
export const updateViralApi = (id, data, onProgress) =>
  api.put(`/cms/viral/${id}`, data, withProgress(onProgress));
export const deleteViralApi = (id) => api.delete(`/cms/viral/${id}`);

export const createTestimonialApi = (data, onProgress) =>
  api.post('/cms/testimonials', data, withProgress(onProgress));
export const updateTestimonialApi = (id, data, onProgress) =>
  api.put(`/cms/testimonials/${id}`, data, withProgress(onProgress));
export const deleteTestimonialApi = (id) => api.delete(`/cms/testimonials/${id}`);
