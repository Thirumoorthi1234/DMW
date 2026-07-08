import axiosInstance from './axios';

export const managerAPI = {
  getDashboardStats: async () => {
    return axiosInstance.get('/manager/dashboard-stats');
  },
  getPrograms: async (params = {}) => {
    return axiosInstance.get('/manager/programs', { params });
  },
  getProgram: async (id) => {
    return axiosInstance.get(`/manager/programs/${id}`);
  },
  approveProgram: async (id) => {
    return axiosInstance.put(`/manager/programs/${id}/approve`);
  },
  rejectProgram: async (id, reason) => {
    return axiosInstance.put(`/manager/programs/${id}/reject`, { reason });
  },
  getTeam: async () => {
    return axiosInstance.get('/manager/team');
  },
  getTeamMemberProgress: async (userId) => {
    return axiosInstance.get(`/manager/team/${userId}/progress`);
  },
  getDepartmentReports: async (params = {}) => {
    return axiosInstance.get('/manager/reports/department', { params });
  },
  signOffCertificate: async (id) => {
    return axiosInstance.put(`/manager/certificates/${id}/signoff`);
  },
};
