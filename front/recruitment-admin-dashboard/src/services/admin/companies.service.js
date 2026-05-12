// src/services/admin/companies.service.js - CORRECTED VERSION

import api from '../../api/axiosConfig';
import { API_ENDPOINTS } from '../../api/endpoints';

class CompaniesService {
  async getAll(page = 1, limit = 10, search = '', status = '') {
    const params = { page, limit };
    if (search) params.search = search;
    if (status) params.status = status;
    try {
      const response = await api.get(API_ENDPOINTS.COMPANIES.GET_ALL, { params });
      return response.data;
    } catch (error) {
      console.error('Error fetching companies:', error);
      throw error;
    }
  }

  async getOne(id) {
    try {
      const response = await api.get(API_ENDPOINTS.COMPANIES.GET_ONE(id));
      return response.data;
    } catch (error) {
      throw error;
    }
  }

  async approve(id) {
    try {
      const response = await api.post(API_ENDPOINTS.COMPANIES.APPROVE(id));
      return response.data;
    } catch (error) {
      throw error;
    }
  }

  async reject(id, reason) {
    try {
      const response = await api.post(API_ENDPOINTS.COMPANIES.REJECT(id), { reason });
      return response.data;
    } catch (error) {
      throw error;
    }
  }

  async delete(id) {
    try {
      const response = await api.delete(API_ENDPOINTS.COMPANIES.DELETE(id));
      return response.data;
    } catch (error) {
      throw error;
    }
  }

  async getStats() {
    try {
      const response = await api.get(API_ENDPOINTS.COMPANIES.STATISTICS);
      return response.data;
    } catch (error) {
      console.error('Error fetching company stats:', error);
      return {
        totalCompanies: 0,
        totalJobs: 0,
        avgJobsPerCompany: 0
      };
    }
  }
}

export default new CompaniesService();