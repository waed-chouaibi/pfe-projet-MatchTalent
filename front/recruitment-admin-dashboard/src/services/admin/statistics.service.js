// src/services/admin/statistics.service.js - CORRECTED VERSION

import api from '../../api/axiosConfig';
import { API_ENDPOINTS } from '../../api/endpoints';

class StatisticsService {
  async getOverview() {
    try {
      const response = await api.get(API_ENDPOINTS.STATISTICS.OVERVIEW);
      return response.data;
    } catch (error) {
      console.error('Error fetching overview stats:', error);
      return {
        totalUsers: 0,
        totalCompanies: 0,
        totalJobs: 0,
        totalApplications: 0,
        trends: {
          newUsersLast30Days: 0,
          newJobsLast30Days: 0,
          newApplicationsLast30Days: 0
        }
      };
    }
  }

  async getUserStats() {
    try {
      const response = await api.get(API_ENDPOINTS.STATISTICS.USERS);
      return response.data;
    } catch (error) {
      console.error('Error fetching user stats:', error);
      return {
        totalUsers: 0,
        usersByRole: [
          { role: 'candidate', count: 0 },
          { role: 'company', count: 0 },
          { role: 'admin', count: 0 }
        ]
      };
    }
  }

  async getJobStats() {
    try {
      const response = await api.get(API_ENDPOINTS.STATISTICS.JOBS);
      return response.data;
    } catch (error) {
      console.error('Error fetching job stats:', error);
      return {
        totalJobs: 0,
        jobsByContractType: [],
        jobsByCity: []
      };
    }
  }

  async getApplicationStats() {
    try {
      const response = await api.get(API_ENDPOINTS.STATISTICS.APPLICATIONS);
      return response.data;
    } catch (error) {
      console.error('Error fetching application stats:', error);
      return {
        totalApplications: 0,
        pending: 0,
        accepted: 0,
        rejected: 0,
        avgMatchScore: 0,
        applicationsByStatus: []
      };
    }
  }
}

export default new StatisticsService();