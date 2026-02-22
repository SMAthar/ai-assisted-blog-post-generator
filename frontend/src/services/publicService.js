import api from './api';

export const publicService = {
  listPosts: (params = {}) => api.get('/public/posts/', { params }),
  getPost: (slug) => api.get(`/public/posts/${slug}/`),
  submitFeedback: (slug, data) => api.post(`/public/posts/${slug}/feedback/`, data),
};

export default publicService;
