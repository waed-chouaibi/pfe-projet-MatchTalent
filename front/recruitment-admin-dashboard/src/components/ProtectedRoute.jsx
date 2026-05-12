// src/components/ProtectedRoute.jsx - COMPLETE CORRECTED VERSION
import React from 'react';
import { Navigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import LoadingSpinner from './LoadingSpinner';

const ProtectedRoute = ({ children, requireAdmin = false, requiredPermissions = [] }) => {
  const { isAuthenticated, loading, user, isAdmin, hasPermission } = useAuth();

  console.log('🔒 ProtectedRoute - isAuthenticated:', isAuthenticated);
  console.log('🔒 ProtectedRoute - loading:', loading);
  console.log('🔒 ProtectedRoute - user:', user);
  console.log('🔒 ProtectedRoute - requireAdmin:', requireAdmin);
  console.log('🔒 ProtectedRoute - isAdmin:', isAdmin);

  if (loading) {
    return <LoadingSpinner />;
  }

  if (!isAuthenticated) {
    console.log('🔒 Not authenticated, redirecting to login');
    return <Navigate to="/login" replace />;
  }

  if (requireAdmin && !isAdmin) {
    console.log('🔒 Admin required but user is not admin, redirecting to dashboard');
    return <Navigate to="/dashboard" replace />;
  }

  // Check for required permissions
  if (requiredPermissions.length > 0 && hasPermission) {
    const hasAllPermissions = requiredPermissions.every(permission => 
      hasPermission(permission)
    );
    
    if (!hasAllPermissions) {
      console.log('🔒 Missing required permissions, redirecting to dashboard');
      return <Navigate to="/dashboard" replace />;
    }
  }

  console.log('🔒 Authenticated, rendering protected content');
  return children;
};

export default ProtectedRoute;