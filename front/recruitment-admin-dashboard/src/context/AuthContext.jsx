// src/context/AuthContext.jsx - FIXED VERSION

import React, { createContext, useState, useContext, useEffect, useCallback } from 'react';
import axios from 'axios';
import api from '../api/axiosConfig';

const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:3001';

const AuthContext = createContext();

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within AuthProvider');
  }
  return context;
};

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [isAdmin, setIsAdmin] = useState(false);
  const [isSuperAdmin, setIsSuperAdmin] = useState(false);

  useEffect(() => {
    checkAuth();
  }, []);

  const checkAuth = async () => {
    const token = localStorage.getItem('admin_access_token') || 
                  localStorage.getItem('token');
    const userData = localStorage.getItem('admin_user') || 
                     localStorage.getItem('user');
    
    console.log('🔍 Checking auth - Token:', !!token);
    console.log('🔍 Checking auth - User data:', !!userData);
    
    if (token && userData) {
      try {
        const parsedUser = JSON.parse(userData);
        
        const isAdminUser = parsedUser.role === 'administrateur' || 
                           parsedUser.role === 'admin' ||
                           parsedUser.role === 'administrator';
        
        if (!isAdminUser) {
          console.warn('⚠️ User is not an admin');
          clearAuthData();
          setLoading(false);
          return;
        }
        
        // Don't validate token with health endpoint - just trust the stored token
        // The interceptor will handle token refresh if needed
        setUser(parsedUser);
        setIsAuthenticated(true);
        setIsAdmin(true);
        setIsSuperAdmin(parsedUser.adminRole === 'super_admin');
        console.log('✅ Auth check successful, user:', parsedUser.email);
        
      } catch (error) {
        console.error('Auth check failed:', error);
        clearAuthData();
      }
    } else {
      console.log('🔍 No auth data found');
      clearAuthData();
    }
    setLoading(false);
  };

  const clearAuthData = () => {
    localStorage.removeItem('admin_access_token');
    localStorage.removeItem('admin_refresh_token');
    localStorage.removeItem('token');
    localStorage.removeItem('refreshToken');
    localStorage.removeItem('admin_user');
    localStorage.removeItem('user');
    setUser(null);
    setIsAuthenticated(false);
    setIsAdmin(false);
    setIsSuperAdmin(false);
  };

  const login = useCallback(async (email, password) => {
    setLoading(true);
    setError(null);
    
    console.log('🔐 Login attempt for:', email);
    
    try {
      const response = await axios.post(`${API_BASE_URL}/administrateur/login`, {
        email: email,
        motDePasse: password,
      });
      
      console.log('📝 Login response status:', response.status);
      
      const { accessToken, refreshToken, user: userData, success } = response.data;
      
      if (!success || !accessToken) {
        throw new Error(response.data.message || 'Login failed');
      }
      
      const isAdminUser = userData.role === 'administrateur' || 
                         userData.role === 'admin' ||
                         userData.role === 'administrator';
      
      if (!isAdminUser) {
        console.error('❌ User is not an administrator. Role:', userData.role);
        throw new Error('Access denied. Administrator privileges required.');
      }
      
      // Store tokens
      localStorage.setItem('admin_access_token', accessToken);
      localStorage.setItem('token', accessToken);
      localStorage.setItem('admin_refresh_token', refreshToken);
      localStorage.setItem('refreshToken', refreshToken);
      localStorage.setItem('admin_user', JSON.stringify(userData));
      localStorage.setItem('user', JSON.stringify(userData));
      
      setUser(userData);
      setIsAuthenticated(true);
      setIsAdmin(true);
      setIsSuperAdmin(userData.adminRole === 'super_admin');
      
      console.log('✅ Admin login successful');
      
      return { success: true, data: response.data };
    } catch (error) {
      console.error('❌ Login failed:', error.response?.data || error.message);
      const errorMessage = error.response?.data?.message || error.message || 'Login failed';
      setError(errorMessage);
      clearAuthData();
      return { success: false, error: errorMessage };
    } finally {
      setLoading(false);
    }
  }, []);

  const logout = useCallback(async () => {
    console.log('👋 Logging out...');
    try {
      const token = localStorage.getItem('admin_access_token');
      if (token) {
        await axios.post(`${API_BASE_URL}/administrateur/logout`, {}, {
          headers: { Authorization: `Bearer ${token}` }
        }).catch(() => {});
      }
    } finally {
      clearAuthData();
      window.location.href = '/login';
    }
  }, []);

  const value = {
    user,
    isAuthenticated,
    loading,
    error,
    login,
    logout,
    isAdmin,
    isSuperAdmin,
  };

  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  );
};