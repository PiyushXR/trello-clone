import axiosInstance from './axiosInstance';

export const workspaceApi = {
  create: (payload) => axiosInstance.post('/workspaces', payload),
  getAll: () => axiosInstance.get('/workspaces'),
  getById: (id) => axiosInstance.get(`/workspaces/${id}`),
  update: (id, payload) => axiosInstance.patch(`/workspaces/${id}`, payload),
  remove: (id) => axiosInstance.delete(`/workspaces/${id}`),
  addMember: (id, payload) => axiosInstance.post(`/workspaces/${id}/members`, payload),
  removeMember: (id, memberId) => axiosInstance.delete(`/workspaces/${id}/members/${memberId}`),
};
