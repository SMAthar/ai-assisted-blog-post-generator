import api from './api';

export const postService = {
  // AI Generation
  generate: (data) => api.post('/posts/generate/', data),

  // CRUD
  list: (params = {}) => api.get('/posts/', { params }),
  get: (id) => api.get(`/posts/${id}/`),
  create: (data) => api.post('/posts/', data),
  update: (id, data) => api.put(`/posts/${id}/`, data),
  patch: (id, data) => api.patch(`/posts/${id}/`, data),
  delete: (id) => api.delete(`/posts/${id}/`),

  // Actions
  publish: (id) => api.post(`/posts/${id}/publish/`),
  unpublish: (id) => api.post(`/posts/${id}/unpublish/`),
};

export default postService;
