// src/hooks/useAuth.js
import { useContext } from 'react';
import AuthContext from '../context/AuthContext';

/**
 * Custom hook to use auth context
 * Use this instead of importing useAuth directly from AuthContext
 * to avoid Fast Refresh issues
 */
export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};

// Also export as default for convenience
export default useAuth;