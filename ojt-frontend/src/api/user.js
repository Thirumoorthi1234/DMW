import axiosInstance from './axios';

export const userAPI = {
  getDashboardStats: async () => {
    return axiosInstance.get('/user/dashboard-stats');
  },
  getMyPrograms: async () => {
    return axiosInstance.get('/user/my-programs');
  },
  getMyProgramDetail: async (id) => {
    return axiosInstance.get(`/user/my-programs/${id}`);
  },
  getMyModules: async (programId) => {
    return axiosInstance.get(`/user/my-modules/${programId}`);
  },
  getLogs: async (params = {}) => {
    return axiosInstance.get('/user/logs', { params });
  },
  storeLog: async (data) => {
    return axiosInstance.post('/user/logs', data);
  },
  updateLog: async (id, data) => {
    return axiosInstance.put(`/user/logs/${id}`, data);
  },
  deleteLog: async (id) => {
    return axiosInstance.delete(`/user/logs/${id}`);
  },
  submitLog: async (id) => {
    return axiosInstance.put(`/user/logs/${id}/submit`);
  },
  getAssessments: async (moduleId) => {
    return axiosInstance.get(`/user/assessments/${moduleId}`);
  },
  getQuizDetails: async (id) => {
    return axiosInstance.get(`/user/assessments/${id}/details`);
  },
  takeAssessment: async (id, answers) => {
    return axiosInstance.post(`/user/assessments/${id}/take`, { answers });
  },
  getMyResults: async (params = {}) => {
    return axiosInstance.get('/user/my-results', { params });
  },
  uploadDocument: async (formData) => {
    return axiosInstance.post('/user/documents/upload', formData, {
      headers: {
        'Content-Type': 'multipart/form-data',
      },
    });
  },
  getDocuments: async (params = {}) => {
    return axiosInstance.get('/user/documents', { params });
  },
  getCertificates: async () => {
    return axiosInstance.get('/user/certificates');
  },
  getMyReskillTrainings: async () => {
    return axiosInstance.get('/user/reskill-trainings');
  },
  downloadCertificate: async (id) => {
    return axiosInstance.get(`/user/certificates/${id}/download`, {
      responseType: 'blob', // download file stream correctly
    });
  },
  downloadQuizCertificate: async (id) => {
    return axiosInstance.get(`/user/my-results/${id}/certificate`, {
      responseType: 'blob',
    });
  },
  lockQuiz: async (id) => {
    return axiosInstance.post(`/user/assessments/${id}/lock`);
  },
  getQuizLockStatus: async (id) => {
    return axiosInstance.get(`/user/assessments/${id}/lock-status`);
  },
};
