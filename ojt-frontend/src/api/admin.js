import axiosInstance from './axios';

export const adminAPI = {
  getDashboardStats: async () => {
    return axiosInstance.get('/admin/dashboard-stats');
  },
  getUsers: async (params = {}) => {
    return axiosInstance.get('/admin/users', { params });
  },
  getUser: async (id) => {
    return axiosInstance.get(`/admin/users/${id}`);
  },
  createUser: async (data) => {
    return axiosInstance.post('/admin/users', data);
  },
  updateUser: async (id, data) => {
    return axiosInstance.put(`/admin/users/${id}`, data);
  },
  deleteUser: async (id) => {
    return axiosInstance.delete(`/admin/users/${id}`);
  },
  bulkImport: async (formData) => {
    return axiosInstance.post('/admin/users/bulk-import', formData, {
      headers: {
        'Content-Type': 'multipart/form-data',
      },
    });
  },
  getDepartments: async () => {
    return axiosInstance.get('/departments');
  },
  createDepartment: async (data) => {
    return axiosInstance.post('/admin/departments', data);
  },
  updateDepartment: async (id, data) => {
    return axiosInstance.put(`/admin/departments/${id}`, data);
  },
  deleteDepartment: async (id) => {
    return axiosInstance.delete(`/admin/departments/${id}`);
  },
  getPrograms: async () => {
    return axiosInstance.get('/admin/programs');
  },
  getActivityLogs: async (params = {}) => {
    return axiosInstance.get('/admin/activity-logs', { params });
  },
  sendSystemNotification: async (data) => {
    return axiosInstance.post('/admin/notifications/send', data);
  },
  revokeCertificate: async (id) => {
    return axiosInstance.put(`/admin/certificates/${id}/revoke`);
  },
  getWebcamRequests: async () => {
    return axiosInstance.get('/admin/webcam-requests');
  },
  approveWebcamRequest: async (id) => {
    return axiosInstance.put(`/admin/webcam-requests/${id}/approve`);
  },
  rejectWebcamRequest: async (id) => {
    return axiosInstance.put(`/admin/webcam-requests/${id}/reject`);
  },
  toggleWebcamRequest: async (id, webcamRequired) => {
    return axiosInstance.put(`/admin/webcam-requests/${id}/toggle`, { webcam_required: webcamRequired });
  },
  getQuizLocks: async () => {
    return axiosInstance.get('/admin/quiz-locks');
  },
  unlockQuiz: async (id) => {
    return axiosInstance.delete(`/admin/quiz-locks/${id}`);
  },
};
