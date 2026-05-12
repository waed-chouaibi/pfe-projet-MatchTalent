// src/services/admin/admin.service.js
import api from '../../api/axiosConfig';
import { API_ENDPOINTS } from '../../api/endpoints';

class AdminService {
  /**
   * Get all administrators
   * @returns {Promise<Array>} List of admins
   */
  async getAllAdmins() {
    try {
      const response = await api.get(API_ENDPOINTS.ADMIN.GET_ALL);
      return response.data.users;
    } catch (error) {
      throw this.handleError(error);
    }
  }
  
  /**
   * Get admin by ID
   * @param {number} id - Admin ID
   * @returns {Promise<Object>} Admin data
   */
  async getAdminById(id) {
    try {
      const response = await api.get(API_ENDPOINTS.ADMIN.GET_ONE(id));
      return response.data.user;
    } catch (error) {
      throw this.handleError(error);
    }
  }
  
  /**
   * Create new admin
   * @param {Object} adminData - Admin data
   * @returns {Promise<Object>} Created admin
   */
  async createAdmin(adminData) {
    try {
      const response = await api.post(API_ENDPOINTS.ADMIN.CREATE, adminData);
      return response.data.newuser;
    } catch (error) {
      throw this.handleError(error);
    }
  }
  
  /**
   * Update admin
   * @param {number} id - Admin ID
   * @param {Object} adminData - Updated data
   * @returns {Promise<Object>} Updated admin
   */
  async updateAdmin(id, adminData) {
    try {
      const response = await api.patch(API_ENDPOINTS.ADMIN.UPDATE(id), adminData);
      return response.data.user;
    } catch (error) {
      throw this.handleError(error);
    }
  }
  
  /**
   * Delete admin
   * @param {number} id - Admin ID
   * @returns {Promise<Object>} Deletion result
   */
  async deleteAdmin(id) {
    try {
      const response = await api.delete(API_ENDPOINTS.ADMIN.DELETE(id));
      return response.data;
    } catch (error) {
      throw this.handleError(error);
    }
  }
  
  handleError(error) {
    if (error.response) {
      const message = error.response.data.message || 'An error occurred';
      return new Error(message);
    }
    return new Error(error.message || 'Network error');
  }
}

export default new AdminService();