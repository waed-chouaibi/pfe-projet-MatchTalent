// src/services/admin/jobs.service.js - CORRECTED VERSION

import api from '../../api/axiosConfig';
import { API_ENDPOINTS } from '../../api/endpoints';

class JobsService {
  async getAll(page = 1, limit = 10, search = '', status = '') {
    const params = { page, limit };
    if (search) params.search = search;
    if (status) params.status = status;
    try {
      const response = await api.get(API_ENDPOINTS.JOBS.GET_ALL, { params });
      return response.data;
    } catch (error) {
      console.error('Error fetching jobs:', error);
      throw error;
    }
  }

  async getOne(id) {
    try {
      const response = await api.get(API_ENDPOINTS.JOBS.GET_ONE(id));
      return response.data;
    } catch (error) {
      throw error;
    }
  }

  async approve(id) {
    try {
      const response = await api.post(API_ENDPOINTS.JOBS.APPROVE(id));
      return response.data;
    } catch (error) {
      throw error;
    }
  }

  async reject(id, reason) {
    try {
      const response = await api.post(API_ENDPOINTS.JOBS.REJECT(id), { reason });
      return response.data;
    } catch (error) {
      throw error;
    }
  }

  async delete(id) {
    try {
      const response = await api.delete(API_ENDPOINTS.JOBS.DELETE(id));
      return response.data;
    } catch (error) {
      throw error;
    }
  }

  async getStats() {
    try {
      const response = await api.get(API_ENDPOINTS.JOBS.STATISTICS);
      return response.data;
    } catch (error) {
      console.error('Error fetching job stats:', error);
      return {
        totalJobs: 0,
        activeJobs: 0,
        totalApplications: 0
      };
    }
  }
}

export default new JobsService();