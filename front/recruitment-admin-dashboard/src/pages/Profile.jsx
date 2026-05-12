// src/pages/Profile.jsx - COMPLETE WORKING VERSION

import React, { useState, useEffect } from 'react';
import { 
  User, 
  Mail, 
  Briefcase,
  Camera,
  Save,
  Edit2,
  Phone,
  MapPin,
  Clock,
  Building2
} from 'lucide-react';
import { FaGithub, FaLinkedin, FaTwitter, FaGlobe } from 'react-icons/fa';
import profileService from '../services/admin/profile.service';
import { useAuth } from '../context/AuthContext';

const Profile = ({ showNotification }) => {
  const { user: authUser } = useAuth();
  const [isEditing, setIsEditing] = useState(false);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [profile, setProfile] = useState({
    firstName: '',
    lastName: '',
    email: '',
    phone: '',
    role: '',
    createdAt: null,
  });

  const [tempProfile, setTempProfile] = useState(profile);

  useEffect(() => {
    fetchProfile();
  }, []);

  const fetchProfile = async () => {
    try {
      setLoading(true);
      const response = await profileService.getProfile();
      if (response.success && response.data) {
        const userData = response.data;
        setProfile({
          firstName: userData.firstName || '',
          lastName: userData.lastName || '',
          email: userData.email || '',
          phone: userData.phone || '',
          role: userData.role || userData.adminRole || 'Administrator',
          createdAt: userData.createdAt,
        });
        setTempProfile({
          firstName: userData.firstName || '',
          lastName: userData.lastName || '',
          email: userData.email || '',
          phone: userData.phone || '',
          role: userData.role || userData.adminRole || 'Administrator',
          createdAt: userData.createdAt,
        });
      }
    } catch (error) {
      console.error('Error fetching profile:', error);
      if (showNotification) {
        showNotification('Failed to load profile', 'error');
      }
    } finally {
      setLoading(false);
    }
  };

  const handleEdit = () => {
    setTempProfile({ ...profile });
    setIsEditing(true);
  };

  const handleCancel = () => {
    setIsEditing(false);
    setTempProfile({ ...profile });
  };

  const handleSave = async () => {
    try {
      setSaving(true);
      const response = await profileService.updateProfile({
        nom: tempProfile.lastName,
        prenom: tempProfile.firstName,
        email: tempProfile.email,
        telephone: tempProfile.phone,
      });
      
      if (response.success) {
        setProfile({ ...tempProfile });
        setIsEditing(false);
        if (showNotification) {
          showNotification('Profile updated successfully!', 'success');
        }
      } else {
        throw new Error(response.message || 'Update failed');
      }
    } catch (error) {
      console.error('Error saving profile:', error);
      if (showNotification) {
        showNotification(error.message || 'Failed to update profile', 'error');
      }
    } finally {
      setSaving(false);
    }
  };

  const handleChange = (field, value) => {
    setTempProfile({ ...tempProfile, [field]: value });
  };

  const InfoField = ({ label, value, field, type = 'text' }) => (
    <div>
      <label className="block text-xs font-medium text-gray-500 mb-1">{label}</label>
      {isEditing ? (
        <input
          type={type}
          value={tempProfile[field] || ''}
          onChange={(e) => handleChange(field, e.target.value)}
          className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
        />
      ) : (
        <p className="text-sm text-gray-900">{value || 'Not specified'}</p>
      )}
    </div>
  );

  if (loading) {
    return (
      <div className="flex items-center justify-center h-96">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
      </div>
    );
  }

  return (
    <div className="p-6 space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold text-gray-800">My Profile</h2>
          <p className="text-gray-600 mt-1">Manage your personal information and preferences</p>
        </div>
        {!isEditing ? (
          <button 
            onClick={handleEdit} 
            className="bg-blue-600 hover:bg-blue-700 text-white font-medium py-2 px-4 rounded-lg transition-colors duration-200 flex items-center space-x-2"
          >
            <Edit2 size={18} />
            <span>Edit Profile</span>
          </button>
        ) : (
          <div className="flex space-x-3">
            <button 
              onClick={handleCancel} 
              disabled={saving}
              className="bg-gray-200 hover:bg-gray-300 text-gray-700 font-medium py-2 px-4 rounded-lg transition-colors duration-200 disabled:opacity-50"
            >
              Cancel
            </button>
            <button 
              onClick={handleSave} 
              disabled={saving}
              className="bg-blue-600 hover:bg-blue-700 text-white font-medium py-2 px-4 rounded-lg transition-colors duration-200 flex items-center space-x-2 disabled:opacity-50"
            >
              {saving ? (
                <>
                  <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                  <span>Saving...</span>
                </>
              ) : (
                <>
                  <Save size={18} />
                  <span>Save Changes</span>
                </>
              )}
            </button>
          </div>
        )}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left Column - Avatar & Info */}
        <div className="space-y-6">
          {/* Avatar Card */}
          <div className="bg-white rounded-xl shadow-sm p-6 text-center">
            <div className="relative inline-block">
              <div className="h-32 w-32 rounded-full bg-gradient-to-br from-blue-500 to-blue-700 flex items-center justify-center mx-auto shadow-lg">
                <User size={48} className="text-white" />
              </div>
            </div>
            <h3 className="mt-4 text-xl font-semibold text-gray-800">
              {profile.firstName} {profile.lastName}
            </h3>
            <p className="text-sm text-gray-500">{profile.role}</p>
          </div>

          {/* Account Stats Card */}
          <div className="bg-white rounded-xl shadow-sm p-6">
            <h3 className="text-sm font-semibold text-gray-800 mb-4">Account Statistics</h3>
            <div className="space-y-3">
              <div className="flex justify-between items-center">
                <span className="text-sm text-gray-600">Email</span>
                <span className="text-sm font-medium text-gray-800">{profile.email}</span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-sm text-gray-600">Phone</span>
                <span className="text-sm font-medium text-gray-800">{profile.phone || 'Not set'}</span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-sm text-gray-600">Account status</span>
                <span className="px-2 py-1 text-xs rounded-full bg-green-100 text-green-700">Active</span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-sm text-gray-600">Role</span>
                <span className="text-sm font-medium text-gray-800">{profile.role}</span>
              </div>
            </div>
          </div>
        </div>

        {/* Right Column - Personal Information */}
        <div className="lg:col-span-2 space-y-6">
          {/* Personal Information Card */}
          <div className="bg-white rounded-xl shadow-sm p-6">
            <h3 className="text-lg font-semibold text-gray-800 mb-4 flex items-center space-x-2">
              <User size={20} className="text-blue-600" />
              <span>Personal Information</span>
            </h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <InfoField label="First Name" value={tempProfile.firstName} field="firstName" />
              <InfoField label="Last Name" value={tempProfile.lastName} field="lastName" />
              <InfoField label="Email Address" value={tempProfile.email} field="email" type="email" />
              <InfoField label="Phone Number" value={tempProfile.phone} field="phone" type="tel" />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Profile;