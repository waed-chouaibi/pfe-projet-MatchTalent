// src/services/admin/applications.service.js - CORRECTED VERSION

import api from '../../api/axiosConfig';
import { API_ENDPOINTS } from '../../api/endpoints';

class ApplicationsService {
  async getAll(page = 1, limit = 10, status = '', search = '') {
    const params = { page, limit };
    if (status) params.status = status;
    if (search) params.search = search;
    try {
      const response = await api.get(API_ENDPOINTS.APPLICATIONS.GET_ALL, { params });
      return response.data;
    } catch (error) {
      console.error('Error fetching applications:', error);
      throw error;
    }
  }

  async getOne(id) {
    try {
      const response = await api.get(API_ENDPOINTS.APPLICATIONS.GET_ONE(id));
      return response.data;
    } catch (error) {
      throw error;
    }
  }

  async updateStatus(id, status) {
    try {
      const response = await api.patch(API_ENDPOINTS.APPLICATIONS.UPDATE_STATUS(id), { status });
      return response.data;
    } catch (error) {
      throw error;
    }
  }

  async delete(id) {
    try {
      const response = await api.delete(API_ENDPOINTS.APPLICATIONS.DELETE(id));
      return response.data;
    } catch (error) {
      throw error;
    }
  }

  async getStats() {
    try {
      const response = await api.get(API_ENDPOINTS.APPLICATIONS.STATISTICS);
      return response.data;
    } catch (error) {
      console.error('Error fetching application stats:', error);
      return {
        totalApplications: 0,
        pending: 0,
        accepted: 0,
        rejected: 0,
        avgMatchScore: 0
      };
    }
  }
}

export default new ApplicationsService();