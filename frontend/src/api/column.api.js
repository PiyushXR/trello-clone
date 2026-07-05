import axiosInstance from './axiosInstance';

export const columnApi = {
  create: (payload) => axiosInstance.post('/columns', payload),
  getByBoard: (boardId) => axiosInstance.get(`/columns/board/${boardId}`),
  update: (id, payload) => axiosInstance.patch(`/columns/${id}`, payload),
  remove: (id) => axiosInstance.delete(`/columns/${id}`),
  reorder: (payload) => axiosInstance.patch('/columns/reorder', payload),
};
