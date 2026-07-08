import axiosInstance from './axios';

export const authAPI = {
  login: async (email, password) => {
    return axiosInstance.post('/auth/login', { email, password });
  },
  logout: async () => {
    return axiosInstance.post('/auth/logout');
  },
  refresh: async () => {
    return axiosInstance.post('/auth/refresh');
  },
  me: async () => {
    return axiosInstance.get('/auth/me');
  },
  forgotPassword: async (email) => {
    return axiosInstance.post('/auth/forgot-password', { email });
  },
  resetPassword: async (token, email, password, passwordConfirmation) => {
    return axiosInstance.post('/auth/reset-password', {
      token,
      email,
      password,
      password_confirmation: passwordConfirmation,
    });
  },
};
