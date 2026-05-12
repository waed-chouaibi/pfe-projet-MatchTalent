// src/services/auth/token.service.js
import { jwtDecode } from 'jwt-decode';

class TokenService {
  /**
   * Get access token
   * @returns {string|null} Access token
   */
  getAccessToken() {
    return localStorage.getItem('admin_access_token');
  }
  
  /**
   * Get refresh token
   * @returns {string|null} Refresh token
   */
  getRefreshToken() {
    return localStorage.getItem('admin_refresh_token');
  }
  
  /**
   * Set tokens
   * @param {string} accessToken - Access token
   * @param {string} refreshToken - Refresh token
   */
  setTokens(accessToken, refreshToken) {
    localStorage.setItem('admin_access_token', accessToken);
    localStorage.setItem('admin_refresh_token', refreshToken);
  }
  
  /**
   * Clear all tokens
   */
  clearTokens() {
    localStorage.removeItem('admin_access_token');
    localStorage.removeItem('admin_refresh_token');
    localStorage.removeItem('admin_user');
  }
  
  /**
   * Decode access token
   * @returns {Object|null} Decoded token
   */
  decodeToken() {
    const token = this.getAccessToken();
    if (!token) return null;
    
    try {
      return jwtDecode(token);
    } catch (error) {
      console.error('Error decoding token:', error);
      return null;
    }
  }
  
  /**
   * Check if token is expired
   * @returns {boolean} Token expiry status
   */
  isTokenExpired() {
    const decoded = this.decodeToken();
    if (!decoded) return true;
    
    const currentTime = Date.now() / 1000;
    return decoded.exp < currentTime;
  }
  
  /**
   * Get token expiry time
   * @returns {number|null} Expiry timestamp
   */
  getTokenExpiry() {
    const decoded = this.decodeToken();
    return decoded ? decoded.exp : null;
  }
  
  /**
   * Get user info from token
   * @returns {Object|null} User info
   */
  getUserFromToken() {
    const decoded = this.decodeToken();
    if (!decoded) return null;
    
    return {
      id: decoded.id,
      email: decoded.email,
      role: decoded.role
    };
  }
}

export default new TokenService();