// src/services/admin/users.service.js - CORRECTED VERSION

import api from '../../api/axiosConfig';
import { API_ENDPOINTS } from '../../api/endpoints';

class UsersService {
  async getAll(page = 1, limit = 10, search = '', role = '') {
    const params = { page, limit };
    if (search) params.search = search;
    if (role) params.role = role;
    try {
      const response = await api.get(API_ENDPOINTS.USERS.GET_ALL, { params });
      return response.data;
    } catch (error) {
      console.error('Error fetching users:', error);
      throw error;
    }
  }

  async getOne(id) {
    try {
      const response = await api.get(API_ENDPOINTS.USERS.GET_ONE(id));
      return response.data;
    } catch (error) {
      throw error;
    }
  }

  async block(id, reason) {
    try {
      const response = await api.post(API_ENDPOINTS.USERS.BLOCK(id), { reason });
      return response.data;
    } catch (error) {
      throw error;
    }
  }

  async unblock(id) {
    try {
      const response = await api.post(API_ENDPOINTS.USERS.UNBLOCK(id));
      return response.data;
    } catch (error) {
      throw error;
    }
  }

  async delete(id) {
    try {
      const response = await api.delete(API_ENDPOINTS.USERS.DELETE(id));
      return response.data;
    } catch (error) {
      throw error;
    }
  }

  async getStats() {
    try {
      const response = await api.get(API_ENDPOINTS.USERS.STATISTICS);
      return response.data;
    } catch (error) {
      console.error('Error fetching user stats:', error);
      // Return default stats to avoid breaking the UI
      return {
        totalUsers: 0,
        candidates: 0,
        companies: 0,
        admins: 0
      };
    }
  }
}

export default new UsersService();