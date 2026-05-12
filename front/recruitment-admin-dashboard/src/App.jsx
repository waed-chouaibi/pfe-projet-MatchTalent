// src/App.jsx - ENSURE THEMEPROVIDER IS INCLUDED

import React from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider, useAuth } from './context/AuthContext';
import { ThemeProvider } from './context/ThemeContext'; // ✅ Make sure this import exists
import Sidebar from './components/Layout/Sidebar';
import Topbar from './components/Layout/Topbar';
import Login from './pages/Login';
import Dashboard from './pages/Dashboard';
import UsersManagement from './pages/UsersManagement';
import CompaniesManagement from './pages/CompaniesManagement';
import JobOffers from './pages/JobOffers';
import Applications from './pages/Applications';
import AISettings from './pages/AISettings';
import Statistics from './pages/Statistics';
import Moderation from './pages/Moderation';
import Settings from './pages/Settings';
import Profile from './pages/Profile';
import AccountSettings from './pages/AccountSettings';
import Security from './pages/Security';
import NotificationToast from './components/NotificationToast';
import { useNotification } from './hooks/useNotification';

function AppContent() {
  const { isAuthenticated, loading } = useAuth();
  const { notifications, removeNotification } = useNotification();

  console.log('📱 AppContent - isAuthenticated:', isAuthenticated);
  console.log('📱 AppContent - loading:', loading);

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen dark:bg-gray-900">
        <div className="text-center">
          <div className="w-16 h-16 border-4 border-primary-500 border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
          <p className="text-gray-600 dark:text-gray-400">Loading...</p>
        </div>
      </div>
    );
  }

  if (!isAuthenticated) {
    console.log('📱 Not authenticated, showing login page');
    return <Login />;
  }

  console.log('📱 Authenticated, showing dashboard layout');
  return (
    <div className="flex h-screen bg-gray-50 dark:bg-gray-900">
      <Sidebar />
      <div className="flex-1 flex flex-col overflow-hidden">
        <Topbar />
        <main className="flex-1 overflow-y-auto">
          <Routes>
            <Route path="/" element={<Navigate to="/dashboard" replace />} />
            <Route path="/dashboard" element={<Dashboard />} />
            <Route path="/users" element={<UsersManagement />} />
            <Route path="/companies" element={<CompaniesManagement />} />
            <Route path="/jobs" element={<JobOffers />} />
            <Route path="/applications" element={<Applications />} />
            <Route path="/ai-settings" element={<AISettings />} />
            <Route path="/statistics" element={<Statistics />} />
            <Route path="/moderation" element={<Moderation />} />
            <Route path="/settings" element={<Settings />} />
            <Route path="/profile" element={<Profile />} />
            <Route path="/account-settings" element={<AccountSettings />} />
            <Route path="/security" element={<Security />} />
            <Route path="*" element={<Navigate to="/dashboard" replace />} />
          </Routes>
        </main>
      </div>
      
      {/* Global Notifications */}
      {notifications.map(notif => (
        <NotificationToast
          key={notif.id}
          message={notif.message}
          type={notif.type}
          onClose={() => removeNotification(notif.id)}
        />
      ))}
    </div>
  );
}

function App() {
  return (
    <Router>
      <AuthProvider>
        <ThemeProvider> {/* ✅ Make sure ThemeProvider wraps AppContent */}
          <AppContent />
        </ThemeProvider>
      </AuthProvider>
    </Router>
  );
}

export default App;