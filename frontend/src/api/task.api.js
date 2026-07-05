import axiosInstance from './axiosInstance';

export const taskApi = {
  create: (payload) => axiosInstance.post('/tasks', payload),
  getByColumn: (columnId) => axiosInstance.get(`/tasks/column/${columnId}`),
  getById: (id) => axiosInstance.get(`/tasks/${id}`),
  update: (id, payload) => axiosInstance.patch(`/tasks/${id}`, payload),
  remove: (id) => axiosInstance.delete(`/tasks/${id}`),
  move: (id, payload) => axiosInstance.patch(`/tasks/${id}/move`, payload),
  reorder: (payload) => axiosInstance.patch('/tasks/reorder', payload),
  addComment: (id, text) => axiosInstance.post(`/tasks/${id}/comments`, { text }),
  deleteComment: (id, commentId) => axiosInstance.delete(`/tasks/${id}/comments/${commentId}`),
};
