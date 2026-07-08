import axiosInstance from './axios';

export const skillMatrixAPI = {
  // --- Trainee (User) ---
  submitSelfAssessment: async (data) => {
    return axiosInstance.post('/user/skill-matrix/submit', data);
  },
  getMySkillMatrix: async () => {
    return axiosInstance.get('/user/skill-matrix');
  },

  // --- Trainer ---
  getTrainerMatrices: async () => {
    return axiosInstance.get('/trainer/skill-matrix');
  },
  consolidate: async (id) => {
    return axiosInstance.post(`/trainer/skill-matrix/${id}/consolidate`);
  },
  review: async (id, data) => {
    return axiosInstance.put(`/trainer/skill-matrix/${id}/review`, data);
  },
  sendToManager: async (id) => {
    return axiosInstance.post(`/trainer/skill-matrix/${id}/send-to-manager`);
  },

  // --- Manager ---
  getManagerMatrices: async () => {
    return axiosInstance.get('/manager/skill-matrix');
  },
  managerGetMatrixDetails: async (id) => {
    return axiosInstance.get(`/manager/skill-matrix/${id}`);
  },
  managerReview: async (id, data) => {
    return axiosInstance.put(`/manager/skill-matrix/${id}/review`, data);
  },
  sendToAdmin: async (id) => {
    return axiosInstance.post(`/manager/skill-matrix/${id}/send-to-admin`);
  },
  returnToTrainer: async (id) => {
    return axiosInstance.post(`/manager/skill-matrix/${id}/return-to-trainer`);
  },

  // --- Admin ---
  getAllMatrices: async () => {
    return axiosInstance.get('/admin/skill-matrix');
  },
  getMatrixDetails: async (id) => {
    return axiosInstance.get(`/admin/skill-matrix/${id}`);
  },
  adminApprove: async (id, data) => {
    return axiosInstance.put(`/admin/skill-matrix/${id}/approve`, data);
  },
  setFramework: async (id, data) => {
    return axiosInstance.put(`/admin/skill-matrix/${id}/framework`, data);
  },
  circulate: async (id) => {
    return axiosInstance.post(`/admin/skill-matrix/${id}/circulate`);
  },
  verifySample: async (id) => {
    return axiosInstance.put(`/admin/skill-matrix/${id}/verify`);
  },
  completeMatrix: async (id) => {
    return axiosInstance.put(`/admin/skill-matrix/${id}/complete`);
  },
  runGapAnalysis: async (id) => {
    return axiosInstance.post(`/admin/skill-matrix/${id}/gap-analysis`);
  },
  listGapEmployees: async (id) => {
    return axiosInstance.get(`/admin/skill-matrix/${id}/gap-employees`);
  },
  scheduleReskill: async (id, data) => {
    return axiosInstance.post(`/admin/skill-matrix/${id}/schedule-reskill`, data);
  },
  launchTraining: async (id) => {
    return axiosInstance.put(`/admin/reskill/${id}/launch`);
  },
  recordAssessment: async (id, data) => {
    return axiosInstance.put(`/admin/reskill/${id}/assess`, data);
  },
  updateMatrixAfterTraining: async (id) => {
    return axiosInstance.put(`/admin/skill-matrix/${id}/update-matrix`);
  },
};
