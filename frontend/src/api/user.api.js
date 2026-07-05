import axiosInstance from './axiosInstance';

export const userApi = {
  getProfile: () => axiosInstance.get('/users/me'),
  updateProfile: (payload) => axiosInstance.patch('/users/me', payload),
  searchUsers: (email) => axiosInstance.get('/users/search', { params: { email } }),
  deactivateAccount: () => axiosInstance.delete('/users/me'),
};
