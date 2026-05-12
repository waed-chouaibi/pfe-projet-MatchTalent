import React, { useState } from 'react';
import { 
  Shield, 
  Smartphone, 
  Key, 
  History, 
  CheckCircle,
  AlertTriangle,
  Globe,
  LogOut,
  Mail,
  Lock,
  Clock
} from 'lucide-react';

const Security = ({ showNotification }) => {
  const [twoFactorEnabled, setTwoFactorEnabled] = useState(false);
  const [showBackupCodes, setShowBackupCodes] = useState(false);

  const backupCodes = [
    'ABCD-1234-EFGH-5678',
    'IJKL-9012-MNOP-3456',
    'QRST-7890-UVWX-1234',
    'YZAB-5678-CDEF-9012',
    'GHIJ-3456-KLMN-7890',
  ];

  const handleEnable2FA = () => {
    setTwoFactorEnabled(true);
    setShowBackupCodes(true);
    showNotification('Two-factor authentication enabled! Please save your backup codes.', 'success');
  };

  const handleDisable2FA = () => {
    if (window.confirm('Are you sure you want to disable two-factor authentication?')) {
      setTwoFactorEnabled(false);
      setShowBackupCodes(false);
      showNotification('Two-factor authentication disabled.', 'warning');
    }
  };

  const sessions = [
    { id: 1, device: 'Chrome on Windows', location: 'San Francisco, CA', lastActive: 'Now', current: true },
    { id: 2, device: 'Safari on iPhone', location: 'San Francisco, CA', lastActive: '2 hours ago', current: false },
  ];

  return (
    <div className="p-6 space-y-6 animate-fade-in">
      <div>
        <h2 className="text-2xl font-bold text-gray-800">Security</h2>
        <p className="text-gray-600 mt-1">Manage your account security</p>
      </div>

      {/* Security Score */}
      <div className="bg-gradient-to-r from-primary-50 to-blue-50 rounded-xl p-6 border border-primary-200">
        <div className="flex items-center justify-between flex-wrap gap-4">
          <div className="flex items-center space-x-4">
            <div className="h-16 w-16 bg-primary-600 rounded-full flex items-center justify-center">
              <Shield size={32} className="text-white" />
            </div>
            <div>
              <h3 className="text-lg font-semibold text-gray-800">Security Score: 85%</h3>
              <p className="text-sm text-gray-600">Your account security is strong</p>
            </div>
          </div>
          <button className="px-4 py-2 bg-primary-600 text-white rounded-lg hover:bg-primary-700 transition-colors">
            Run Security Check
          </button>
        </div>
        <div className="mt-4">
          <div className="w-full bg-gray-200 rounded-full h-2">
            <div className="bg-primary-600 h-2 rounded-full" style={{ width: '85%' }}></div>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Two-Factor Authentication */}
        <div className="bg-white rounded-xl shadow-sm hover:shadow-md transition-shadow duration-200 p-6">
          <div className="flex items-center space-x-2 mb-4">
            <Smartphone className="text-primary-600" size={20} />
            <h3 className="text-lg font-semibold text-gray-800">Two-Factor Authentication</h3>
          </div>
          <div className="space-y-4">
            <p className="text-sm text-gray-600">
              Add an extra layer of security to your account by requiring a verification code in addition to your password.
            </p>
            
            {!twoFactorEnabled ? (
              <button onClick={handleEnable2FA} className="w-full bg-primary-600 hover:bg-primary-700 text-white font-medium py-2 px-4 rounded-lg transition-colors duration-200">
                Enable 2FA
              </button>
            ) : (
              <>
                <div className="bg-green-50 border border-green-200 rounded-lg p-4">
                  <div className="flex items-center space-x-2">
                    <CheckCircle className="text-green-500" size={20} />
                    <span className="text-sm font-medium text-green-700">2FA is enabled</span>
                  </div>
                </div>
                <button onClick={handleDisable2FA} className="w-full bg-gray-200 hover:bg-gray-300 text-gray-700 font-medium py-2 px-4 rounded-lg transition-colors duration-200">
                  Disable 2FA
                </button>
              </>
            )}

            {showBackupCodes && twoFactorEnabled && (
              <div className="mt-4">
                <label className="text-sm font-medium text-gray-700 mb-2 block">Backup Codes</label>
                <div className="bg-gray-50 border border-gray-200 rounded-lg p-4">
                  <div className="grid grid-cols-2 gap-2">
                    {backupCodes.map((code, index) => (
                      <code key={index} className="text-xs font-mono text-gray-700">{code}</code>
                    ))}
                  </div>
                  <p className="text-xs text-gray-500 mt-3">
                    Save these backup codes in a secure place. Each code can only be used once.
                  </p>
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Active Sessions */}
        <div className="bg-white rounded-xl shadow-sm hover:shadow-md transition-shadow duration-200 p-6">
          <div className="flex items-center space-x-2 mb-4">
            <Globe className="text-primary-600" size={20} />
            <h3 className="text-lg font-semibold text-gray-800">Active Sessions</h3>
          </div>
          <div className="space-y-3">
            {sessions.map((session) => (
              <div key={session.id} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                <div className="flex-1">
                  <div className="flex items-center space-x-2">
                    <span className="text-sm font-medium text-gray-800">{session.device}</span>
                    {session.current && (
                      <span className="px-2 py-0.5 text-xs bg-green-100 text-green-700 rounded-full">Current</span>
                    )}
                  </div>
                  <p className="text-xs text-gray-500 mt-1">{session.location} • Last active: {session.lastActive}</p>
                </div>
                {!session.current && (
                  <button className="text-red-600 hover:text-red-700 text-sm">
                    Revoke
                  </button>
                )}
              </div>
            ))}
          </div>
        </div>

        {/* Login History */}
        <div className="bg-white rounded-xl shadow-sm hover:shadow-md transition-shadow duration-200 p-6">
          <div className="flex items-center space-x-2 mb-4">
            <History className="text-primary-600" size={20} />
            <h3 className="text-lg font-semibold text-gray-800">Recent Login Activity</h3>
          </div>
          <div className="space-y-2">
            <div className="flex items-center justify-between p-2 hover:bg-gray-50 rounded-lg">
              <div>
                <p className="text-sm font-medium text-gray-800">Chrome on Windows</p>
                <p className="text-xs text-gray-500">San Francisco, CA • Today at 09:42</p>
              </div>
              <span className="text-xs px-2 py-1 bg-green-100 text-green-700 rounded-full">Success</span>
            </div>
            <div className="flex items-center justify-between p-2 hover:bg-gray-50 rounded-lg">
              <div>
                <p className="text-sm font-medium text-gray-800">Safari on iPhone</p>
                <p className="text-xs text-gray-500">San Francisco, CA • Yesterday at 14:23</p>
              </div>
              <span className="text-xs px-2 py-1 bg-green-100 text-green-700 rounded-full">Success</span>
            </div>
            <div className="flex items-center justify-between p-2 hover:bg-gray-50 rounded-lg">
              <div>
                <p className="text-sm font-medium text-gray-800">Unknown Device</p>
                <p className="text-xs text-gray-500">Unknown Location • Jan 17, 2024</p>
              </div>
              <span className="text-xs px-2 py-1 bg-red-100 text-red-700 rounded-full">Failed</span>
            </div>
          </div>
        </div>

        {/* Security Tips */}
        <div className="bg-white rounded-xl shadow-sm hover:shadow-md transition-shadow duration-200 p-6">
          <div className="flex items-center space-x-2 mb-4">
            <AlertTriangle className="text-primary-600" size={20} />
            <h3 className="text-lg font-semibold text-gray-800">Security Tips</h3>
          </div>
          <div className="space-y-3">
            <div className="flex items-start space-x-3">
              <AlertTriangle size={16} className="text-yellow-500 mt-0.5" />
              <p className="text-sm text-gray-600">Use a strong, unique password for your account</p>
            </div>
            <div className="flex items-start space-x-3">
              <AlertTriangle size={16} className="text-yellow-500 mt-0.5" />
              <p className="text-sm text-gray-600">Enable two-factor authentication for extra security</p>
            </div>
            <div className="flex items-start space-x-3">
              <AlertTriangle size={16} className="text-yellow-500 mt-0.5" />
              <p className="text-sm text-gray-600">Never share your login credentials with anyone</p>
            </div>
            <div className="flex items-start space-x-3">
              <AlertTriangle size={16} className="text-yellow-500 mt-0.5" />
              <p className="text-sm text-gray-600">Review your active sessions regularly</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Security;

