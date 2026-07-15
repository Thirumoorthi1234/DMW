import axiosInstance from './axios';

export const trainerAPI = {
  getDashboardStats: async () => {
    return axiosInstance.get('/trainer/dashboard-stats');
  },
  getTrainees: async (params = {}) => {
    return axiosInstance.get('/trainer/trainees', { params });
  },
  getTraineeProgress: async (userId) => {
    return axiosInstance.get(`/trainer/trainees/${userId}/progress`);
  },
  getPrograms: async (params = {}) => {
    return axiosInstance.get('/trainer/programs', { params });
  },
  getProgram: async (id) => {
    return axiosInstance.get(`/trainer/programs/${id}`);
  },
  createProgram: async (data) => {
    return axiosInstance.post('/trainer/programs', data);
  },
  updateProgram: async (id, data) => {
    return axiosInstance.put(`/trainer/programs/${id}`, data);
  },
  deleteProgram: async (id) => {
    return axiosInstance.delete(`/trainer/programs/${id}`);
  },
  submitProgramForApproval: async (id) => {
    return axiosInstance.post(`/trainer/programs/${id}/submit-for-approval`);
  },
  getProgramTrainees: async (id, params = {}) => {
    return axiosInstance.get(`/trainer/programs/${id}/trainees`, { params });
  },
  enrollTrainees: async (id, userIds) => {
    return axiosInstance.post(`/trainer/programs/${id}/enroll`, { user_ids: userIds });
  },
  getModules: async (params = {}) => {
    return axiosInstance.get('/trainer/modules', { params });
  },
  createModule: async (data) => {
    return axiosInstance.post('/trainer/modules', data);
  },
  updateModule: async (id, data) => {
    return axiosInstance.put(`/trainer/modules/${id}`, data);
  },
  deleteModule: async (id) => {
    return axiosInstance.delete(`/trainer/modules/${id}`);
  },
  createSession: async (data) => {
    return axiosInstance.post('/trainer/sessions', data);
  },
  updateSession: async (id, data) => {
    return axiosInstance.put(`/trainer/sessions/${id}`, data);
  },
  markAttendance: async (sessionId, attendance) => {
    return axiosInstance.post(`/trainer/sessions/${sessionId}/attendance`, { attendance });
  },
  getLogs: async (params = {}) => {
    return axiosInstance.get('/trainer/logs', { params });
  },
  approveLog: async (id, remarks) => {
    return axiosInstance.put(`/trainer/logs/${id}/approve`, { remarks });
  },
  rejectLog: async (id, reason) => {
    return axiosInstance.put(`/trainer/logs/${id}/reject`, { reason });
  },
  createAssessment: async (data) => {
    return axiosInstance.post('/trainer/assessments', data);
  },
  updateAssessment: async (id, data) => {
    return axiosInstance.put(`/trainer/assessments/${id}`, data);
  },
  getAssessmentResults: async (id, params = {}) => {
    return axiosInstance.get(`/trainer/assessments/${id}/results`, { params });
  },
  gradeResult: async (id, score, feedback) => {
    return axiosInstance.put(`/trainer/results/${id}/grade`, { score, feedback });
  },
  issueCertificate: async (userId, programId) => {
    return axiosInstance.post('/trainer/certificates/issue', { user_id: userId, program_id: programId });
  },
  getEligibles: async () => {
    return axiosInstance.get('/trainer/certificates/eligibles');
  },
  getIssuedCertificates: async () => {
    return axiosInstance.get('/trainer/certificates/issued');
  },
  downloadCertificate: async (id) => {
    return axiosInstance.get(`/trainer/certificates/${id}/download`, { responseType: 'blob' });
  },
};
