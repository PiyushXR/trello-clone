import axiosInstance from './axiosInstance';

export const boardApi = {
  create: (payload) => axiosInstance.post('/boards', payload),
  getByWorkspace: (workspaceId) => axiosInstance.get(`/boards/workspace/${workspaceId}`),
  getById: (id) => axiosInstance.get(`/boards/${id}`),
  getFullDetails: (id) => axiosInstance.get(`/boards/${id}/full`),
  update: (id, payload) => axiosInstance.patch(`/boards/${id}`, payload),
  remove: (id) => axiosInstance.delete(`/boards/${id}`),
  addMember: (id, email) => axiosInstance.post(`/boards/${id}/members`, { email }),
};
