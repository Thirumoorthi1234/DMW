import axiosInstance from './axios';

export const sharedAPI = {
  getNotifications: async (params = {}) => {
    return axiosInstance.get('/notifications', { params });
  },
  markNotificationRead: async (id) => {
    return axiosInstance.put(`/notifications/${id}/read`);
  },
  markAllNotificationsRead: async () => {
    return axiosInstance.put('/notifications/read-all');
  },
  getProfile: async () => {
    return axiosInstance.get('/profile');
  },
  updateProfile: async (data) => {
    return axiosInstance.put('/profile', data);
  },
  changePassword: async (oldPassword, password, passwordConfirmation) => {
    return axiosInstance.put('/profile/change-password', {
      old_password: oldPassword,
      password,
      password_confirmation: passwordConfirmation,
    });
  },
};
