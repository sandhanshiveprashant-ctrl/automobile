import api from './axios.js';

export const fetchReviews = (targetType, targetId) =>
  api.get('/reviews', { params: { targetType, targetId } });

export const createReview = (payload) => api.post('/reviews', payload);

export const updateReview = (id, payload) => api.patch(`/reviews/${id}`, payload);

export const deleteReview = (id) => api.delete(`/reviews/${id}`);
