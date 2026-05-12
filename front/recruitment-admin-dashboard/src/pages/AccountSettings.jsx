// src/pages/AccountSettings.jsx - UPDATED WITH THEMECONTEXT

import React, { useState, useEffect } from 'react';
import { 
  Mail, 
  Bell, 
  Globe, 
  Save, 
  Eye, 
  EyeOff,
  Download,
  Trash2,
  Monitor,
  Sun,
  Moon,
} from 'lucide-react';
import profileService from '../services/admin/profile.service';
import { useTheme } from '../context/ThemeContext';

const AccountSettings = ({ showNotification }) => {
  const { theme, setTheme } = useTheme();
  const [saving, setSaving] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [localTheme, setLocalTheme] = useState(theme);
  
  // Load saved settings from localStorage on mount
  const loadSavedSettings = () => {
    const savedSettings = localStorage.getItem('admin_settings');
    if (savedSettings) {
      try {
        const parsed = JSON.parse(savedSettings);
        return {
          emailNotifications: parsed.emailNotifications ?? true,
          pushNotifications: parsed.pushNotifications ?? true,
          language: parsed.language || 'en',
          timezone: parsed.timezone || 'America/Los_Angeles',
          compactView: parsed.compactView ?? false,
        };
      } catch (e) {
        console.error('Error loading settings:', e);
      }
    }
    return {
      emailNotifications: true,
      pushNotifications: true,
      language: 'en',
      timezone: 'America/Los_Angeles',
      compactView: false,
    };
  };

  const [settings, setSettings] = useState(loadSavedSettings);
  const [passwordData, setPasswordData] = useState({
    currentPassword: '',
    newPassword: '',
    confirmPassword: '',
  });

  // Sync localTheme with global theme
  useEffect(() => {
    setLocalTheme(theme);
  }, [theme]);

  const handleThemeChange = (newTheme) => {
    setLocalTheme(newTheme);
    setTheme(newTheme);
  };

  const handleSaveSettings = async () => {
    setSaving(true);
    try {
      const settingsToSave = {
        ...settings,
        theme: localTheme,
      };
      localStorage.setItem('admin_settings', JSON.stringify(settingsToSave));
      
      if (showNotification) {
        showNotification('Account settings saved successfully!', 'success');
      }
    } catch (error) {
      console.error('Error saving settings:', error);
      if (showNotification) {
        showNotification('Failed to save settings', 'error');
      }
    } finally {
      setSaving(false);
    }
  };

  const handlePasswordChange = (e) => {
    setPasswordData({ ...passwordData, [e.target.name]: e.target.value });
  };

  const handlePasswordSubmit = async (e) => {
    e.preventDefault();
    
    if (passwordData.newPassword !== passwordData.confirmPassword) {
      if (showNotification) showNotification('Passwords do not match!', 'error');
      return;
    }
    if (passwordData.newPassword.length < 8) {
      if (showNotification) showNotification('Password must be at least 8 characters!', 'error');
      return;
    }
    if (passwordData.newPassword === passwordData.currentPassword) {
      if (showNotification) showNotification('New password must be different from current password!', 'error');
      return;
    }
    
    try {
      await profileService.changePassword(passwordData.currentPassword, passwordData.newPassword);
      if (showNotification) showNotification('Password changed successfully!', 'success');
      setPasswordData({ currentPassword: '', newPassword: '', confirmPassword: '' });
    } catch (error) {
      if (showNotification) showNotification(error.message || 'Failed to change password', 'error');
    }
  };

  const handleExportData = () => {
    const dataStr = JSON.stringify({ ...settings, theme: localTheme }, null, 2);
    const dataUri = 'data:application/json;charset=utf-8,'+ encodeURIComponent(dataStr);
    const linkElement = document.createElement('a');
    linkElement.setAttribute('href', dataUri);
    linkElement.setAttribute('download', 'account-settings.json');
    linkElement.click();
    if (showNotification) showNotification('Settings exported successfully!', 'success');
  };

  return (
    <div className="p-6 space-y-6">
      <div>
        <h2 className="text-2xl font-bold text-gray-800 dark:text-white">Account Settings</h2>
        <p className="text-gray-600 dark:text-gray-400 mt-1">Manage your account preferences</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Notification Settings */}
        <div className="bg-white dark:bg-gray-800 rounded-xl shadow-sm p-6">
          <div className="flex items-center space-x-2 mb-4">
            <Bell className="text-blue-600 dark:text-blue-400" size={20} />
            <h3 className="text-lg font-semibold text-gray-800 dark:text-white">Notifications</h3>
          </div>
          <div className="space-y-4">
            <label className="flex items-center justify-between cursor-pointer">
              <span className="text-sm text-gray-700 dark:text-gray-300">Email Notifications</span>
              <input
                type="checkbox"
                checked={settings.emailNotifications}
                onChange={(e) => setSettings({ ...settings, emailNotifications: e.target.checked })}
                className="w-4 h-4 text-blue-600 rounded focus:ring-blue-500"
              />
            </label>
            <label className="flex items-center justify-between cursor-pointer">
              <span className="text-sm text-gray-700 dark:text-gray-300">Push Notifications</span>
              <input
                type="checkbox"
                checked={settings.pushNotifications}
                onChange={(e) => setSettings({ ...settings, pushNotifications: e.target.checked })}
                className="w-4 h-4 text-blue-600 rounded focus:ring-blue-500"
              />
            </label>
          </div>
        </div>

        {/* Appearance Settings - THEME SELECTION */}
        <div className="bg-white dark:bg-gray-800 rounded-xl shadow-sm p-6">
          <div className="flex items-center space-x-2 mb-4">
            <Monitor className="text-blue-600 dark:text-blue-400" size={20} />
            <h3 className="text-lg font-semibold text-gray-800 dark:text-white">Appearance</h3>
          </div>
          <div className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">Theme</label>
              <div className="grid grid-cols-3 gap-2">
                <button
                  onClick={() => handleThemeChange('light')}
                  className={`p-3 rounded-lg border transition-all duration-200 flex flex-col items-center gap-1 ${
                    localTheme === 'light' 
                      ? 'border-blue-500 bg-blue-50 dark:bg-blue-900/30 ring-2 ring-blue-500' 
                      : 'border-gray-200 dark:border-gray-700 hover:border-blue-300'
                  }`}
                >
                  <Sun size={24} className={localTheme === 'light' ? 'text-blue-600' : 'text-gray-600 dark:text-gray-400'} />
                  <span className={`text-xs ${localTheme === 'light' ? 'text-blue-600 font-medium' : 'text-gray-600 dark:text-gray-400'}`}>Light</span>
                </button>
                <button
                  onClick={() => handleThemeChange('dark')}
                  className={`p-3 rounded-lg border transition-all duration-200 flex flex-col items-center gap-1 ${
                    localTheme === 'dark' 
                      ? 'border-blue-500 bg-blue-50 dark:bg-blue-900/30 ring-2 ring-blue-500' 
                      : 'border-gray-200 dark:border-gray-700 hover:border-blue-300'
                  }`}
                >
                  <Moon size={24} className={localTheme === 'dark' ? 'text-blue-600' : 'text-gray-600 dark:text-gray-400'} />
                  <span className={`text-xs ${localTheme === 'dark' ? 'text-blue-600 font-medium' : 'text-gray-600 dark:text-gray-400'}`}>Dark</span>
                </button>
                <button
                  onClick={() => handleThemeChange('system')}
                  className={`p-3 rounded-lg border transition-all duration-200 flex flex-col items-center gap-1 ${
                    localTheme === 'system' 
                      ? 'border-blue-500 bg-blue-50 dark:bg-blue-900/30 ring-2 ring-blue-500' 
                      : 'border-gray-200 dark:border-gray-700 hover:border-blue-300'
                  }`}
                >
                  <Monitor size={24} className={localTheme === 'system' ? 'text-blue-600' : 'text-gray-600 dark:text-gray-400'} />
                  <span className={`text-xs ${localTheme === 'system' ? 'text-blue-600 font-medium' : 'text-gray-600 dark:text-gray-400'}`}>System</span>
                </button>
              </div>
            </div>
          </div>
        </div>

        {/* Language & Region */}
        <div className="bg-white dark:bg-gray-800 rounded-xl shadow-sm p-6">
          <div className="flex items-center space-x-2 mb-4">
            <Globe className="text-blue-600 dark:text-blue-400" size={20} />
            <h3 className="text-lg font-semibold text-gray-800 dark:text-white">Language & Region</h3>
          </div>
          <div className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">Language</label>
              <select
                value={settings.language}
                onChange={(e) => setSettings({ ...settings, language: e.target.value })}
                className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-blue-500 bg-white dark:bg-gray-700 text-gray-900 dark:text-white"
              >
                <option value="en">English (US)</option>
                <option value="fr">Français</option>
                <option value="es">Español</option>
                <option value="de">Deutsch</option>
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">Time Zone</label>
              <select
                value={settings.timezone}
                onChange={(e) => setSettings({ ...settings, timezone: e.target.value })}
                className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-blue-500 bg-white dark:bg-gray-700 text-gray-900 dark:text-white"
              >
                <option value="America/Los_Angeles">Pacific Time (US & Canada)</option>
                <option value="America/New_York">Eastern Time (US & Canada)</option>
                <option value="Europe/London">London (GMT)</option>
                <option value="Europe/Paris">Paris (CET)</option>
                <option value="Asia/Tokyo">Tokyo (JST)</option>
              </select>
            </div>
          </div>
        </div>

        {/* Data & Export */}
        <div className="bg-white dark:bg-gray-800 rounded-xl shadow-sm p-6">
          <div className="flex items-center space-x-2 mb-4">
            <Download className="text-blue-600 dark:text-blue-400" size={20} />
            <h3 className="text-lg font-semibold text-gray-800 dark:text-white">Data & Export</h3>
          </div>
          <div className="space-y-4">
            <button 
              onClick={handleExportData} 
              className="w-full bg-gray-200 dark:bg-gray-700 hover:bg-gray-300 dark:hover:bg-gray-600 text-gray-700 dark:text-gray-200 font-medium py-2 px-4 rounded-lg transition-colors flex items-center justify-center space-x-2"
            >
              <Download size={18} />
              <span>Export All Settings</span>
            </button>
            <p className="text-xs text-gray-500 dark:text-gray-400 text-center">
              Export your settings as a JSON file for backup
            </p>
          </div>
        </div>

        {/* Change Password */}
        <div className="lg:col-span-2 bg-white dark:bg-gray-800 rounded-xl shadow-sm p-6">
          <h3 className="text-lg font-semibold text-gray-800 dark:text-white mb-4">Change Password</h3>
          <form onSubmit={handlePasswordSubmit} className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">Current Password</label>
              <input
                type={showPassword ? 'text' : 'password'}
                name="currentPassword"
                value={passwordData.currentPassword}
                onChange={handlePasswordChange}
                className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-blue-500 bg-white dark:bg-gray-700 text-gray-900 dark:text-white"
                required
                autoComplete="current-password"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">New Password</label>
              <input
                type={showPassword ? 'text' : 'password'}
                name="newPassword"
                value={passwordData.newPassword}
                onChange={handlePasswordChange}
                className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-blue-500 bg-white dark:bg-gray-700 text-gray-900 dark:text-white"
                required
                autoComplete="new-password"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">Confirm New Password</label>
              <div className="relative">
                <input
                  type={showPassword ? 'text' : 'password'}
                  name="confirmPassword"
                  value={passwordData.confirmPassword}
                  onChange={handlePasswordChange}
                  className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-blue-500 bg-white dark:bg-gray-700 text-gray-900 dark:text-white"
                  required
                  autoComplete="new-password"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-500 dark:text-gray-400 hover:text-gray-700 dark:hover:text-gray-200"
                >
                  {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                </button>
              </div>
            </div>
            <button 
              type="submit" 
              className="bg-blue-600 hover:bg-blue-700 text-white font-medium py-2 px-4 rounded-lg transition-colors"
            >
              Update Password
            </button>
          </form>
        </div>
      </div>

      <div className="flex justify-end">
        <button 
          onClick={handleSaveSettings} 
          disabled={saving}
          className="bg-blue-600 hover:bg-blue-700 text-white font-medium py-2 px-4 rounded-lg transition-colors flex items-center space-x-2 disabled:opacity-50 disabled:cursor-not-allowed"
        >
          {saving ? (
            <>
              <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
              <span>Saving...</span>
            </>
          ) : (
            <>
              <Save size={18} />
              <span>Save Settings</span>
            </>
          )}
        </button>
      </div>
    </div>
  );
};

export default AccountSettings;