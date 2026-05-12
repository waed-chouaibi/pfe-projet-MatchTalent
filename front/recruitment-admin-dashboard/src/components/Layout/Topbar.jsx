// src/components/Layout/Topbar.jsx - COMPLETE WITH DARK MODE

import React, { useState, useEffect, useRef } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { 
  Bell, 
  User, 
  LogOut, 
  ChevronDown, 
  Settings, 
  Shield, 
  HelpCircle,
  CheckCircle,
  XCircle,
  AlertCircle,
  MessageCircle,
  Users,
  Briefcase,
  FileText,
  Award,
  UserCircle,
  Key,
  Globe,
  Sun,
  Moon,
  Monitor
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { useNotification } from '../../hooks/useNotification';
import { useTheme } from '../../context/ThemeContext';

const Topbar = () => {
  const navigate = useNavigate();
  const { user, logout } = useAuth();
  const { showNotification } = useNotification();
  const { theme, setTheme } = useTheme();
  const [showNotifications, setShowNotifications] = useState(false);
  const [showUserMenu, setShowUserMenu] = useState(false);
  const [unreadCount, setUnreadCount] = useState(3);
  const [notifications, setNotifications] = useState([
    { 
      id: 1, 
      type: 'success',
      title: 'New user registered', 
      message: 'John Doe joined as a candidate',
      time: '5 min ago', 
      read: false,
      icon: <Users size={16} />
    },
    { 
      id: 2, 
      type: 'warning',
      title: 'Job offer pending approval', 
      message: 'Tech Corp posted a new position',
      time: '1 hour ago', 
      read: false,
      icon: <Briefcase size={16} />
    },
    { 
      id: 3, 
      type: 'info',
      title: 'AI model updated', 
      message: 'Matching algorithm improved by 5%',
      time: '2 hours ago', 
      read: true,
      icon: <Award size={16} />
    },
    { 
      id: 4, 
      type: 'error',
      title: 'Report received', 
      message: 'Suspicious activity detected',
      time: '3 hours ago', 
      read: false,
      icon: <AlertCircle size={16} />
    },
    { 
      id: 5, 
      type: 'success',
      title: 'Application submitted', 
      message: 'New application for Frontend Developer',
      time: '5 hours ago', 
      read: true,
      icon: <FileText size={16} />
    },
  ]);

  const notificationRef = useRef(null);
  const userMenuRef = useRef(null);

  // Get user info from auth context
  const adminName = user?.prenom && user?.nom ? `${user.prenom} ${user.nom}` : user?.email?.split('@')[0] || 'Admin User';
  const adminEmail = user?.email || 'admin@airecruit.com';
  const adminRole = user?.role === 'administrateur' ? 'Super Administrator' : 'Administrator';

  // Close dropdowns when clicking outside
  useEffect(() => {
    const handleClickOutside = (event) => {
      if (notificationRef.current && !notificationRef.current.contains(event.target)) {
        setShowNotifications(false);
      }
      if (userMenuRef.current && !userMenuRef.current.contains(event.target)) {
        setShowUserMenu(false);
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const handleLogout = () => {
    if (window.confirm('Are you sure you want to logout?')) {
      logout();
      if (showNotification) {
        showNotification('Logged out successfully', 'info');
      }
      navigate('/login');
    }
  };

  const markAsRead = (notificationId) => {
    setNotifications(prevNotifications =>
      prevNotifications.map(notif =>
        notif.id === notificationId ? { ...notif, read: true } : notif
      )
    );
    const newUnreadCount = notifications.filter(n => !n.read && n.id !== notificationId).length;
    setUnreadCount(newUnreadCount);
  };

  const markAllAsRead = () => {
    setNotifications(prevNotifications =>
      prevNotifications.map(notif => ({ ...notif, read: true }))
    );
    setUnreadCount(0);
    if (showNotification) {
      showNotification('All notifications marked as read', 'success');
    }
  };

  const getNotificationStyle = (type) => {
    switch(type) {
      case 'success':
        return 'bg-green-50 dark:bg-green-900/20 border-green-200 dark:border-green-800';
      case 'error':
        return 'bg-red-50 dark:bg-red-900/20 border-red-200 dark:border-red-800';
      case 'warning':
        return 'bg-yellow-50 dark:bg-yellow-900/20 border-yellow-200 dark:border-yellow-800';
      default:
        return 'bg-blue-50 dark:bg-blue-900/20 border-blue-200 dark:border-blue-800';
    }
  };

  const getNotificationIconColor = (type) => {
    switch(type) {
      case 'success':
        return 'text-green-500';
      case 'error':
        return 'text-red-500';
      case 'warning':
        return 'text-yellow-500';
      default:
        return 'text-blue-500';
    }
  };

  const handleNavigation = (path) => {
    setShowUserMenu(false);
    navigate(path);
  };

  const cycleTheme = () => {
    if (theme === 'light') setTheme('dark');
    else if (theme === 'dark') setTheme('system');
    else setTheme('light');
  };

  const getThemeIcon = () => {
    if (theme === 'dark') return <Moon size={18} />;
    if (theme === 'light') return <Sun size={18} />;
    return <Monitor size={18} />;
  };

  const getThemeLabel = () => {
    if (theme === 'dark') return 'Dark Mode';
    if (theme === 'light') return 'Light Mode';
    return 'System Theme';
  };

  return (
    <div className="bg-white dark:bg-gray-800 border-b border-gray-200 dark:border-gray-700 px-6 py-3 sticky top-0 z-40 shadow-sm transition-colors duration-200">
      <div className="flex items-center justify-between">
        {/* Left side - Page title can be dynamic */}
        <div className="flex-1">
          <div className="flex items-center space-x-4">
            <div className="hidden md:block">
              <h1 className="text-2xl font-semibold bg-gradient-to-r from-gray-800 to-gray-600 dark:from-gray-200 dark:to-gray-400 bg-clip-text text-transparent">
                Admin Dashboard
              </h1>
              <p className="text-xs text-gray-500 dark:text-gray-400 mt-0.5">Manage your recruitment platform</p>
            </div>
          </div>
        </div>

        {/* Right side - Actions */}
        <div className="flex items-center space-x-4">
          {/* Theme Toggle Button */}
          <button 
            onClick={cycleTheme}
            className="flex items-center space-x-2 p-2 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-700 transition-colors text-gray-600 dark:text-gray-400"
            title={getThemeLabel()}
          >
            {getThemeIcon()}
            <span className="hidden md:inline text-sm">{getThemeLabel()}</span>
          </button>

          {/* Help Button */}
          <button 
            className="hidden md:flex items-center space-x-1 p-2 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-700 transition-colors text-gray-600 dark:text-gray-400"
            onClick={() => showNotification && showNotification('Help documentation will be available soon', 'info')}
          >
            <HelpCircle size={18} />
            <span className="text-sm">Help</span>
          </button>

          {/* Notifications */}
          <div className="relative" ref={notificationRef}>
            <button
              onClick={() => {
                setShowNotifications(!showNotifications);
                setShowUserMenu(false);
              }}
              className="relative p-2 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-700 transition-colors focus:outline-none focus:ring-2 focus:ring-primary-500"
            >
              <Bell size={20} className="text-gray-600 dark:text-gray-400" />
              {unreadCount > 0 && (
                <span className="absolute top-0 right-0 h-5 w-5 bg-red-500 rounded-full text-xs text-white flex items-center justify-center animate-pulse">
                  {unreadCount}
                </span>
              )}
            </button>

            {showNotifications && (
              <div className="absolute right-0 mt-2 w-96 bg-white dark:bg-gray-800 rounded-xl shadow-2xl border border-gray-200 dark:border-gray-700 z-50 overflow-hidden animate-fade-in">
                <div className="p-4 border-b border-gray-200 dark:border-gray-700 flex items-center justify-between bg-gradient-to-r from-gray-50 to-white dark:from-gray-900 dark:to-gray-800">
                  <div>
                    <h3 className="font-semibold text-gray-800 dark:text-white">Notifications</h3>
                    <p className="text-xs text-gray-500 dark:text-gray-400 mt-0.5">You have {unreadCount} unread notifications</p>
                  </div>
                  {unreadCount > 0 && (
                    <button 
                      onClick={markAllAsRead}
                      className="text-xs text-primary-600 hover:text-primary-700 font-medium"
                    >
                      Mark all as read
                    </button>
                  )}
                </div>
                
                <div className="max-h-96 overflow-y-auto">
                  {notifications.length === 0 ? (
                    <div className="p-8 text-center">
                      <CheckCircle className="mx-auto h-12 w-12 text-gray-400 mb-3" />
                      <p className="text-gray-500 dark:text-gray-400">No notifications</p>
                      <p className="text-xs text-gray-400 dark:text-gray-500 mt-1">All caught up!</p>
                    </div>
                  ) : (
                    notifications.map(notif => (
                      <div
                        key={notif.id}
                        className={`p-4 border-b border-gray-100 dark:border-gray-700 hover:bg-gray-50 dark:hover:bg-gray-700 cursor-pointer transition-all duration-200 ${
                          !notif.read ? 'bg-gradient-to-r from-blue-50 to-transparent dark:from-blue-900/20' : ''
                        }`}
                        onClick={() => markAsRead(notif.id)}
                      >
                        <div className="flex items-start space-x-3">
                          <div className={`p-2 rounded-lg ${getNotificationStyle(notif.type)}`}>
                            <div className={getNotificationIconColor(notif.type)}>
                              {notif.icon}
                            </div>
                          </div>
                          <div className="flex-1 min-w-0">
                            <div className="flex items-center justify-between mb-1">
                              <p className={`text-sm font-medium ${!notif.read ? 'text-gray-900 dark:text-white' : 'text-gray-600 dark:text-gray-400'}`}>
                                {notif.title}
                              </p>
                              {!notif.read && (
                                <span className="h-2 w-2 bg-blue-500 rounded-full"></span>
                              )}
                            </div>
                            <p className="text-xs text-gray-500 dark:text-gray-400 mb-1">{notif.message}</p>
                            <p className="text-xs text-gray-400 dark:text-gray-500">{notif.time}</p>
                          </div>
                        </div>
                      </div>
                    ))
                  )}
                </div>
                
                <div className="p-3 border-t border-gray-200 dark:border-gray-700 bg-gray-50 dark:bg-gray-900">
                  <button 
                    className="w-full text-center text-sm text-primary-600 hover:text-primary-700 font-medium"
                    onClick={() => {
                      setShowNotifications(false);
                      showNotification && showNotification('View all notifications feature coming soon', 'info');
                    }}
                  >
                    View all notifications →
                  </button>
                </div>
              </div>
            )}
          </div>

          {/* User Menu */}
          <div className="relative" ref={userMenuRef}>
            <button
              onClick={() => {
                setShowUserMenu(!showUserMenu);
                setShowNotifications(false);
              }}
              className="flex items-center space-x-3 p-1.5 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-700 transition-colors focus:outline-none focus:ring-2 focus:ring-primary-500"
            >
              <div className="relative">
                <div className="h-9 w-9 bg-gradient-to-br from-primary-500 to-primary-700 rounded-full flex items-center justify-center shadow-md">
                  <User size={18} className="text-white" />
                </div>
                <div className="absolute -bottom-0.5 -right-0.5 h-3 w-3 bg-green-500 rounded-full border-2 border-white dark:border-gray-800"></div>
              </div>
              <div className="hidden md:block text-left">
                <p className="text-sm font-semibold text-gray-700 dark:text-gray-300">{adminName}</p>
                <p className="text-xs text-gray-500 dark:text-gray-400">{adminRole}</p>
              </div>
              <ChevronDown size={16} className="text-gray-500 dark:text-gray-400 hidden md:block" />
            </button>

            {showUserMenu && (
              <div className="absolute right-0 mt-2 w-80 bg-white dark:bg-gray-800 rounded-xl shadow-2xl border border-gray-200 dark:border-gray-700 z-50 overflow-hidden animate-fade-in">
                {/* User Info */}
                <div className="p-4 border-b border-gray-200 dark:border-gray-700 bg-gradient-to-r from-gray-50 to-white dark:from-gray-900 dark:to-gray-800">
                  <div className="flex items-center space-x-3">
                    <div className="h-14 w-14 bg-gradient-to-br from-primary-500 to-primary-700 rounded-full flex items-center justify-center shadow-md">
                      <User size={24} className="text-white" />
                    </div>
                    <div className="flex-1">
                      <p className="text-sm font-semibold text-gray-800 dark:text-white">{adminName}</p>
                      <p className="text-xs text-gray-500 dark:text-gray-400">{adminEmail}</p>
                      <div className="flex items-center space-x-1 mt-1">
                        <Shield size={12} className="text-primary-500" />
                        <p className="text-xs text-primary-600 dark:text-primary-400 font-medium">{adminRole}</p>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Menu Items */}
                <div className="py-2">
                  {/* My Profile */}
                  <button 
                    onClick={() => handleNavigation('/profile')}
                    className="w-full text-left px-4 py-2.5 text-sm text-gray-700 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-gray-700 flex items-center space-x-3 transition-colors group"
                  >
                    <UserCircle size={16} className="text-gray-400 group-hover:text-primary-500 transition-colors" />
                    <span className="flex-1">My Profile</span>
                    <span className="text-xs text-gray-400">View</span>
                  </button>
                  
                  {/* Account Settings */}
                  <button 
                    onClick={() => handleNavigation('/account-settings')}
                    className="w-full text-left px-4 py-2.5 text-sm text-gray-700 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-gray-700 flex items-center space-x-3 transition-colors group"
                  >
                    <Settings size={16} className="text-gray-400 group-hover:text-primary-500 transition-colors" />
                    <span className="flex-1">Account Settings</span>
                    <span className="text-xs text-gray-400">Configure</span>
                  </button>
                  
                  {/* Security */}
                  <button 
                    onClick={() => handleNavigation('/security')}
                    className="w-full text-left px-4 py-2.5 text-sm text-gray-700 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-gray-700 flex items-center space-x-3 transition-colors group"
                  >
                    <Shield size={16} className="text-gray-400 group-hover:text-primary-500 transition-colors" />
                    <span className="flex-1">Security</span>
                    <span className="text-xs text-gray-400">Protect</span>
                  </button>
                  
                  {/* Theme Toggle in Menu */}
                  <button 
                    onClick={() => {
                      cycleTheme();
                      setShowUserMenu(false);
                    }}
                    className="w-full text-left px-4 py-2.5 text-sm text-gray-700 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-gray-700 flex items-center space-x-3 transition-colors group"
                  >
                    {getThemeIcon()}
                    <span className="flex-1">{getThemeLabel()}</span>
                    <span className="text-xs text-gray-400">Toggle</span>
                  </button>
                  
                  {/* Divider */}
                  <div className="border-t border-gray-200 dark:border-gray-700 my-2"></div>
                  
                  {/* Help & Support */}
                  <button 
                    onClick={() => {
                      setShowUserMenu(false);
                      showNotification && showNotification('Help & Support coming soon', 'info');
                    }}
                    className="w-full text-left px-4 py-2.5 text-sm text-gray-700 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-gray-700 flex items-center space-x-3 transition-colors group"
                  >
                    <HelpCircle size={16} className="text-gray-400 group-hover:text-primary-500 transition-colors" />
                    <span className="flex-1">Help & Support</span>
                  </button>
                  
                  {/* Logout */}
                  <button 
                    onClick={handleLogout}
                    className="w-full text-left px-4 py-2.5 text-sm text-red-600 dark:text-red-400 hover:bg-red-50 dark:hover:bg-red-900/20 flex items-center space-x-3 transition-colors group mt-2"
                  >
                    <LogOut size={16} className="text-red-500" />
                    <span className="flex-1">Logout</span>
                  </button>
                </div>

                {/* Version Info */}
                <div className="p-3 border-t border-gray-200 dark:border-gray-700 bg-gray-50 dark:bg-gray-900">
                  <div className="flex items-center justify-between">
                    <p className="text-xs text-gray-500 dark:text-gray-400">Version 2.0.0</p>
                    <p className="text-xs text-gray-500 dark:text-gray-400">© 2024 AI Recruit</p>
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default Topbar;