import axiosInstance from './axiosInstance';

export const authApi = {
  register: (payload) => axiosInstance.post('/auth/register', payload),
  login: (payload) => axiosInstance.post('/auth/login', payload),
  logout: () => axiosInstance.post('/auth/logout'),
  logoutAll: () => axiosInstance.post('/auth/logout-all'),
  refreshToken: () => axiosInstance.post('/auth/refresh-token'),
  getMe: () => axiosInstance.get('/auth/me'),
  forgotPassword: (email) => axiosInstance.post('/auth/forgot-password', { email }),
  resetPassword: (token, password) =>
    axiosInstance.patch(`/auth/reset-password/${token}`, { password }),
  changePassword: (payload) => axiosInstance.patch('/auth/change-password', payload),
};
