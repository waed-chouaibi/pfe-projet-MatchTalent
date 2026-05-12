// src/api/axiosConfig.js - UPDATED VERSION

import axios from 'axios';
import { jwtDecode } from 'jwt-decode';

const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:3001';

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

const getAccessToken = () => {
  return localStorage.getItem('admin_access_token') || 
         localStorage.getItem('token') || 
         localStorage.getItem('accessToken');
};

const getRefreshToken = () => {
  return localStorage.getItem('admin_refresh_token') || 
         localStorage.getItem('refreshToken');
};

const setTokens = (accessToken, refreshToken) => {
  if (accessToken) {
    localStorage.setItem('admin_access_token', accessToken);
    localStorage.setItem('token', accessToken);
    localStorage.setItem('accessToken', accessToken);
  }
  if (refreshToken) {
    localStorage.setItem('admin_refresh_token', refreshToken);
    localStorage.setItem('refreshToken', refreshToken);
  }
};

const clearTokens = () => {
  const keys = [
    'admin_access_token', 'token', 'accessToken',
    'admin_refresh_token', 'refreshToken',
    'admin_user', 'user'
  ];
  keys.forEach(key => localStorage.removeItem(key));
};

const api = axios.create({
  baseURL: API_BASE_URL,
  timeout: 30000,
  headers: { 
    'Content-Type': 'application/json',
  },
  withCredentials: true,
});

// REQUEST INTERCEPTOR
api.interceptors.request.use(
  (config) => {
    // Don't add token to health endpoint or refresh endpoint
    if (config.url?.includes('/health') || config.url?.includes('/refresh')) {
      console.log(`📤 Skipping auth for: ${config.url}`);
      return config;
    }
    
    const token = getAccessToken();
    
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
      console.log(`✅ Token added to ${config.method} ${config.url}`);
    } else {
      console.warn(`⚠️ No token for ${config.method} ${config.url}`);
    }
    
    // Add admin role header
    config.headers['X-User-Role'] = 'administrateur';
    
    return config;
  },
  (error) => {
    console.error('Request interceptor error:', error);
    return Promise.reject(error);
  }
);

// RESPONSE INTERCEPTOR
api.interceptors.response.use(
  (response) => {
    console.log(`📥 ${response.status} ${response.config.method?.toUpperCase()} ${response.config.url}`);
    return response;
  },
  async (error) => {
    const originalRequest = error.config;
    
    // Don't retry health or refresh endpoints
    if (originalRequest.url?.includes('/health') || originalRequest.url?.includes('/refresh')) {
      console.log(`⏭️ Skipping retry for: ${originalRequest.url}`);
      return Promise.reject(error);
    }
    
    // Prevent infinite loop
    if (originalRequest._retryCount && originalRequest._retryCount > 3) {
      console.error('Max retry attempts reached');
      clearTokens();
      if (!window.location.pathname.includes('/login')) {
        window.location.href = '/login';
      }
      return Promise.reject(error);
    }
    
    originalRequest._retryCount = originalRequest._retryCount || 0;
    
    // Only handle 401
    if (error.response?.status === 401 && !originalRequest._retry) {
      console.log(`🔄 401 on ${originalRequest.url}, attempting refresh...`);
      originalRequest._retry = true;
      originalRequest._retryCount++;
      
      // If already refreshing, queue this request
      if (isRefreshing) {
        console.log('⏳ Refresh in progress, queueing request...');
        return new Promise((resolve, reject) => {
          failedQueue.push({ resolve, reject });
        }).then(token => {
          originalRequest.headers.Authorization = `Bearer ${token}`;
          return api(originalRequest);
        }).catch(err => Promise.reject(err));
      }
      
      isRefreshing = true;
      
      try {
        const refreshToken = getRefreshToken();
        
        if (!refreshToken) {
          console.error('No refresh token available');
          throw new Error('No refresh token');
        }
        
        console.log('🔄 Calling refresh endpoint...');
        
        const response = await axios.post(`${API_BASE_URL}/administrateur/refresh`, {
          refreshToken
        }, {
          headers: { 'Content-Type': 'application/json' }
        });
        
        console.log('Refresh response received');
        
        const { accessToken, refreshToken: newRefreshToken } = response.data;
        
        if (!accessToken) {
          throw new Error('No access token in refresh response');
        }
        
        console.log('✅ Tokens refreshed successfully');
        
        // Store new tokens
        setTokens(accessToken, newRefreshToken || refreshToken);
        
        // Update failed request with new token
        originalRequest.headers.Authorization = `Bearer ${accessToken}`;
        
        // Process queued requests
        processQueue(null, accessToken);
        
        // Retry original request
        return api(originalRequest);
        
      } catch (refreshError) {
        console.error('❌ Token refresh failed:', refreshError);
        processQueue(refreshError, null);
        clearTokens();
        
        // Redirect to login
        if (!window.location.pathname.includes('/login')) {
          console.log('Redirecting to login...');
          window.location.href = '/login';
        }
        
        return Promise.reject(refreshError);
      } finally {
        isRefreshing = false;
      }
    }
    
    return Promise.reject(error);
  }
);

export default api;