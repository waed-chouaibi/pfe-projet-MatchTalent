// src/services/auth/auth.service.js
import api from '../../api/axiosConfig';
import { API_ENDPOINTS } from '../../api/endpoints';

class AuthService {
  /**
   * Login admin user
   * @param {string} email - Admin email
   * @param {string} password - Admin password
   * @returns {Promise<Object>} User data and tokens
   */
  async login(email, password) {
    try {
      const response = await api.post(API_ENDPOINTS.AUTH.LOGIN, {
        email,
        motDePasse: password // Using 'motDePasse' as per backend DTO
      });
      
      if (response.data.accessToken) {
        // Store tokens
        localStorage.setItem('admin_access_token', response.data.accessToken);
        localStorage.setItem('admin_refresh_token', response.data.refreshToken);
        localStorage.setItem('admin_user', JSON.stringify(response.data.user));
      }
      
      return response.data;
    } catch (error) {
      throw this.handleError(error);
    }
  }
  
  /**
   * Logout admin user
   * @returns {Promise<void>}
   */
  async logout() {
    try {
      const refreshToken = localStorage.getItem('admin_refresh_token');
      if (refreshToken) {
        await api.post(API_ENDPOINTS.AUTH.LOGOUT, { refreshToken });
      }
    } catch (error) {
      console.error('Logout error:', error);
    } finally {
      // Always clear local storage
      localStorage.removeItem('admin_access_token');
      localStorage.removeItem('admin_refresh_token');
      localStorage.removeItem('admin_user');
    }
  }
  
  /**
   * Get current admin profile
   * @returns {Promise<Object>} Admin profile
   */
  async getCurrentAdmin() {
    try {
      const response = await api.get(API_ENDPOINTS.AUTH.ME);
      return response.data.user;
    } catch (error) {
      throw this.handleError(error);
    }
  }
  
  /**
   * Update admin password
   * @param {string} oldPassword - Current password
   * @param {string} newPassword - New password
   * @returns {Promise<Object>} Update result
   */
  async updatePassword(oldPassword, newPassword) {
    try {
      const response = await api.put(API_ENDPOINTS.AUTH.UPDATE_PASSWORD, {
        oldPassword,
        newPassword
      });
      return response.data;
    } catch (error) {
      throw this.handleError(error);
    }
  }
  
  /**
   * Refresh access token
   * @returns {Promise<Object>} New tokens
   */
  async refreshToken() {
    const refreshToken = localStorage.getItem('admin_refresh_token');
    if (!refreshToken) {
      throw new Error('No refresh token available');
    }
    
    try {
      const response = await api.post(API_ENDPOINTS.AUTH.REFRESH, {
        refreshToken
      });
      
      if (response.data.accessToken) {
        localStorage.setItem('admin_access_token', response.data.accessToken);
        localStorage.setItem('admin_refresh_token', response.data.refreshToken);
      }
      
      return response.data;
    } catch (error) {
      throw this.handleError(error);
    }
  }
  
  /**
   * Check if user is authenticated
   * @returns {boolean} Authentication status
   */
  isAuthenticated() {
    const token = localStorage.getItem('admin_access_token');
    if (!token) return false;
    
    try {
      const { jwtDecode } = require('jwt-decode');
      const decoded = jwtDecode(token);
      const currentTime = Date.now() / 1000;
      
      return decoded.exp > currentTime;
    } catch (error) {
      return false;
    }
  }
  
  /**
   * Get user role
   * @returns {string|null} User role
   */
  getUserRole() {
    const token = localStorage.getItem('admin_access_token');
    if (!token) return null;
    
    try {
      const { jwtDecode } = require('jwt-decode');
      const decoded = jwtDecode(token);
      return decoded.role;
    } catch (error) {
      return null;
    }
  }
  
  /**
   * Handle API errors
   * @param {Error} error - Error object
   * @returns {Error} Processed error
   */
  handleError(error) {
    if (error.response) {
      // Server responded with error status
      const message = error.response.data.message || 'An error occurred';
      const status = error.response.status;
      return new Error(`${status}: ${message}`);
    } else if (error.request) {
      // Request made but no response
      return new Error('Network error: Unable to connect to server');
    } else {
      // Something else happened
      return new Error(error.message || 'An unexpected error occurred');
    }
  }
}

export default new AuthService();