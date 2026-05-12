// src/services/api.js - COMPLETE FIXED VERSION
import axios from 'axios';

const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:3001';

// Create axios instance
const api = axios.create({
  baseURL: API_BASE_URL,
  timeout: 30000,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Flag to prevent multiple refresh token calls
let isRefreshing = false;
let failedQueue = [];

const processQueue = (error, token = null) => {
  failedQueue.forEach(prom => {
    if (error) {
      prom.reject(error);
    } else {
      prom.resolve(token);
    }
  });
  failedQueue = [];
};

// Request interceptor - Add token
api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('token');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    console.log(`📤 API Request: ${config.method?.toUpperCase()} ${config.url}`);
    if (config.data) {
      console.log(`📦 Request body:`, { ...config.data, password: '***' });
    }
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

// Response interceptor
api.interceptors.response.use(
  (response) => {
    console.log(`📥 API Response: ${response.status} ${response.config.url}`);
    return response;
  },
  async (error) => {
    console.error(`❌ API Error: ${error.response?.status} ${error.config?.url}`);
    console.error('Error details:', error.response?.data);
    
    const originalRequest = error.config;
    
    // If error is 401 and not already retrying
    if (error.response?.status === 401 && !originalRequest._retry) {
      if (isRefreshing) {
        return new Promise((resolve, reject) => {
          failedQueue.push({ resolve, reject });
        })
          .then(token => {
            originalRequest.headers.Authorization = `Bearer ${token}`;
            return api(originalRequest);
          })
          .catch(err => Promise.reject(err));
      }
      
      originalRequest._retry = true;
      isRefreshing = true;
      
      try {
        const refreshToken = localStorage.getItem('refreshToken');
        if (!refreshToken) {
          throw new Error('No refresh token available');
        }
        
        const response = await axios.post(`${API_BASE_URL}/administrateur/refresh`, {
          refreshToken
        });
        
        const { accessToken, refreshToken: newRefreshToken } = response.data;
        
        if (accessToken) {
          localStorage.setItem('token', accessToken);
          localStorage.setItem('refreshToken', newRefreshToken);
          originalRequest.headers.Authorization = `Bearer ${accessToken}`;
          processQueue(null, accessToken);
          return api(originalRequest);
        }
        throw new Error('No access token in refresh response');
      } catch (refreshError) {
        processQueue(refreshError, null);
        localStorage.removeItem('token');
        localStorage.removeItem('refreshToken');
        localStorage.removeItem('user');
        window.location.href = '/login';
        return Promise.reject(refreshError);
      } finally {
        isRefreshing = false;
      }
    }
    
    return Promise.reject(error);
  }
);

// ==================== AUTH API ====================
export const authAPI = {
  // ✅ FIXED: Admin login with correct field mapping
  adminLogin: async (credentials) => {
    try {
      console.log('🔐 Admin login request:', { email: credentials.email });
      
      // Send password as 'motDePasse' as expected by backend
      const response = await api.post('/administrateur/login', {
        email: credentials.email,
        motDePasse: credentials.password,  // ✅ Map password to motDePasse
      });
      
      console.log('📥 Admin login response status:', response.status);
      console.log('📥 Admin login response data:', {
        ...response.data,
        accessToken: response.data.accessToken ? '***' : undefined,
        refreshToken: response.data.refreshToken ? '***' : undefined,
      });
      
      // Handle backend response format (flat structure)
      const { accessToken, refreshToken, user, success } = response.data;
      
      if (!success) {
        throw new Error(response.data.message || 'Login failed');
      }
      
      if (accessToken && refreshToken && user) {
        return {
          tokens: {
            accessToken: accessToken,
            refreshToken: refreshToken,
          },
          user: user,
        };
      }
      
      throw new Error('Invalid response format from server');
    } catch (error) {
      console.error('❌ Admin login API error:', error.message);
      if (error.response?.data?.message) {
        throw new Error(error.response.data.message);
      }
      throw error;
    }
  },
  
  // Regular login (for user frontend)
  login: async (email, password) => {
    const response = await api.post('/auth/signin', { email, password });
    return response.data;
  },
  
  // Register company
  registerCompany: async (data) => {
    const response = await api.post('/auth/register/company', data);
    return response.data;
  },
  
  // Register candidate
  registerCandidate: async (data) => {
    const response = await api.post('/auth/register/candidate', data);
    return response.data;
  },
  
  // Logout
  logout: async () => {
    try {
      const token = localStorage.getItem('token');
      if (token) {
        await api.post('/administrateur/logout');
      }
    } catch (error) {
      console.error('Logout error:', error);
    }
  },
  
  // Refresh token
  refreshToken: async (refreshToken) => {
    const response = await api.post('/administrateur/refresh', { refreshToken });
    return response.data;
  },
  
  // Get current user
  getCurrentUser: async () => {
    const response = await api.get('/administrateur/me');
    return response.data;
  },
  
  // Forgot password
  forgotPassword: async (email) => {
    const response = await api.post('/auth/forgot-password', { email });
    return response.data;
  },
  
  // Reset password
  resetPassword: async (token, newPassword) => {
    const response = await api.post('/auth/reset-password', { token, newPassword });
    return response.data;
  },
  
  // Update profile
  updateProfile: async (userId, data) => {
    const response = await api.put(`/profile/update/${userId}`, data);
    return response.data;
  },
  
  // Update password
  updatePassword: async (userId, oldPassword, newPassword) => {
    const response = await api.put(`/administrateur/update-password`, {
      oldPassword,
      newPassword,
    });
    return response.data;
  },
};

export default api;