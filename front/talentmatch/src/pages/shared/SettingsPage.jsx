// src/pages/shared/SettingsPage.jsx
import React, { useState, useEffect } from 'react';
import { useAuth } from "@/context/AuthContext";
import { toast } from 'sonner';
import API from '@/services/api';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Switch } from '@/components/ui/switch';
import { User, Bell, Lock, Globe, Save, Loader2, Eye, EyeOff } from 'lucide-react';

const SettingsPage = () => {
    const { user } = useAuth();
    const [loading, setLoading] = useState(false);
    const [saving, setSaving] = useState(false);
    const [showPassword, setShowPassword] = useState(false);
    const [activeTab, setActiveTab] = useState('profile');
    
    // Profile Settings
    const [profileSettings, setProfileSettings] = useState({
        firstName: '',
        lastName: '',
        email: '',
        phone: '',
        location: '',
        bio: '',
    });
    
    // Notification Settings
    const [notificationSettings, setNotificationSettings] = useState({
        emailNotifications: true,
        jobAlerts: true,
        applicationUpdates: true,
        messageNotifications: true,
        marketingEmails: false,
    });
    
    // Security Settings
    const [securitySettings, setSecuritySettings] = useState({
        currentPassword: '',
        newPassword: '',
        confirmPassword: '',
        twoFactorAuth: false,
    });
    
    // Privacy Settings
    const [privacySettings, setPrivacySettings] = useState({
        showEmailOnProfile: true,
        showPhoneOnProfile: false,
        allowMessagesFromCompanies: true,
        shareProfileWithAI: true,
    });

    useEffect(() => {
        loadSettings();
    }, []);

    const loadSettings = async () => {
        setLoading(true);
        try {
            const response = await API.GetSettings();
            if (response.data?.success && response.data?.data) {
                const settings = response.data.data;
                setProfileSettings({
                    firstName: settings.firstName || user?.prenom || '',
                    lastName: settings.lastName || user?.nom || '',
                    email: settings.email || user?.email || '',
                    phone: settings.phone || user?.telephone || '',
                    location: settings.location || user?.ville || '',
                    bio: settings.bio || user?.bio || '',
                });
                
                setNotificationSettings({
                    emailNotifications: settings.emailNotifications !== false,
                    jobAlerts: settings.jobAlerts !== false,
                    applicationUpdates: settings.applicationUpdates !== false,
                    messageNotifications: settings.messageNotifications !== false,
                    marketingEmails: settings.marketingEmails || false,
                });
            } else {
                // Fallback to user data
                setProfileSettings({
                    firstName: user?.prenom || '',
                    lastName: user?.nom || '',
                    email: user?.email || '',
                    phone: user?.telephone || '',
                    location: user?.ville || '',
                    bio: user?.bio || '',
                });
            }
        } catch (error) {
            console.error('Error loading settings:', error);
        } finally {
            setLoading(false);
        }
    };

    const handleSaveProfile = async () => {
        setSaving(true);
        try {
            await API.UpdateProfile({
                prenom: profileSettings.firstName,
                nom: profileSettings.lastName,
                email: profileSettings.email,
                telephone: profileSettings.phone,
                ville: profileSettings.location,
                bio: profileSettings.bio,
            });
            toast.success('Profile settings saved successfully');
        } catch (error) {
            console.error('Error saving profile:', error);
            toast.error('Failed to save profile settings');
        } finally {
            setSaving(false);
        }
    };

    const handleSaveNotifications = async () => {
        setSaving(true);
        try {
            await API.UpdateSettings(notificationSettings);
            toast.success('Notification settings saved successfully');
        } catch (error) {
            console.error('Error saving notifications:', error);
            toast.error('Failed to save notification settings');
        } finally {
            setSaving(false);
        }
    };

    const handleUpdatePassword = async () => {
        if (securitySettings.newPassword !== securitySettings.confirmPassword) {
            toast.error('New passwords do not match');
            return;
        }
        
        if (securitySettings.newPassword.length < 6) {
            toast.error('Password must be at least 6 characters');
            return;
        }
        
        setSaving(true);
        try {
            await API.updatePassword(user?.id, securitySettings.currentPassword, securitySettings.newPassword);
            toast.success('Password updated successfully');
            setSecuritySettings({
                currentPassword: '',
                newPassword: '',
                confirmPassword: '',
                twoFactorAuth: securitySettings.twoFactorAuth,
            });
        } catch (error) {
            toast.error(error.response?.data?.message || 'Failed to update password');
        } finally {
            setSaving(false);
        }
    };

    const handleSavePrivacy = async () => {
        setSaving(true);
        try {
            await API.UpdateSettings(privacySettings);
            toast.success('Privacy settings saved successfully');
        } catch (error) {
            console.error('Error saving privacy:', error);
            toast.error('Failed to save privacy settings');
        } finally {
            setSaving(false);
        }
    };

    if (loading) {
        return (
            <div className="flex items-center justify-center h-64">
                <Loader2 className="w-8 h-8 animate-spin text-primary" />
            </div>
        );
    }

    const isCandidate = user?.role?.toLowerCase() === 'candidate';

    return (
        <div className="max-w-4xl mx-auto py-8 px-4">
            <div className="mb-8">
                <h1 className="text-3xl font-bold text-gray-900">Settings</h1>
                <p className="text-gray-600 mt-2">Manage your account settings and preferences</p>
            </div>

            <Tabs value={activeTab} onValueChange={setActiveTab} className="space-y-6">
                <TabsList className="bg-gray-100 p-1 rounded-lg">
                    <TabsTrigger value="profile" className="data-[state=active]:bg-white rounded-md px-4 py-2">
                        <User className="w-4 h-4 mr-2" />
                        Profile
                    </TabsTrigger>
                    <TabsTrigger value="notifications" className="data-[state=active]:bg-white rounded-md px-4 py-2">
                        <Bell className="w-4 h-4 mr-2" />
                        Notifications
                    </TabsTrigger>
                    <TabsTrigger value="security" className="data-[state=active]:bg-white rounded-md px-4 py-2">
                        <Lock className="w-4 h-4 mr-2" />
                        Security
                    </TabsTrigger>
                    <TabsTrigger value="privacy" className="data-[state=active]:bg-white rounded-md px-4 py-2">
                        <Globe className="w-4 h-4 mr-2" />
                        Privacy
                    </TabsTrigger>
                </TabsList>

                <TabsContent value="profile">
                    <Card>
                        <CardHeader>
                            <CardTitle>Profile Information</CardTitle>
                            <CardDescription>Update your personal information</CardDescription>
                        </CardHeader>
                        <CardContent className="space-y-4">
                            <div className="grid md:grid-cols-2 gap-4">
                                <div>
                                    <Label>First Name</Label>
                                    <Input
                                        value={profileSettings.firstName}
                                        onChange={(e) => setProfileSettings({...profileSettings, firstName: e.target.value})}
                                        className="mt-1"
                                    />
                                </div>
                                <div>
                                    <Label>Last Name</Label>
                                    <Input
                                        value={profileSettings.lastName}
                                        onChange={(e) => setProfileSettings({...profileSettings, lastName: e.target.value})}
                                        className="mt-1"
                                    />
                                </div>
                                <div>
                                    <Label>Email</Label>
                                    <Input
                                        type="email"
                                        value={profileSettings.email}
                                        onChange={(e) => setProfileSettings({...profileSettings, email: e.target.value})}
                                        className="mt-1"
                                    />
                                </div>
                                <div>
                                    <Label>Phone</Label>
                                    <Input
                                        value={profileSettings.phone}
                                        onChange={(e) => setProfileSettings({...profileSettings, phone: e.target.value})}
                                        className="mt-1"
                                    />
                                </div>
                                <div>
                                    <Label>Location</Label>
                                    <Input
                                        value={profileSettings.location}
                                        onChange={(e) => setProfileSettings({...profileSettings, location: e.target.value})}
                                        className="mt-1"
                                        placeholder="City, Country"
                                    />
                                </div>
                            </div>
                            <div>
                                <Label>Bio / Summary</Label>
                                <textarea
                                    value={profileSettings.bio}
                                    onChange={(e) => setProfileSettings({...profileSettings, bio: e.target.value})}
                                    className="w-full mt-1 px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-primary"
                                    rows={4}
                                    placeholder="Tell us about yourself..."
                                />
                            </div>
                            <div className="pt-4">
                                <Button onClick={handleSaveProfile} disabled={saving} className="bg-gradient-to-r from-primary to-primary/90">
                                    {saving ? <Loader2 className="w-4 h-4 mr-2 animate-spin" /> : <Save className="w-4 h-4 mr-2" />}
                                    Save Changes
                                </Button>
                            </div>
                        </CardContent>
                    </Card>
                </TabsContent>

                <TabsContent value="notifications">
                    <Card>
                        <CardHeader>
                            <CardTitle>Notification Preferences</CardTitle>
                            <CardDescription>Choose how you want to receive notifications</CardDescription>
                        </CardHeader>
                        <CardContent className="space-y-4">
                            <div className="flex items-center justify-between py-3 border-b">
                                <div>
                                    <p className="font-medium">Email Notifications</p>
                                    <p className="text-sm text-gray-500">Receive notifications via email</p>
                                </div>
                                <Switch
                                    checked={notificationSettings.emailNotifications}
                                    onCheckedChange={(checked) => setNotificationSettings({...notificationSettings, emailNotifications: checked})}
                                />
                            </div>
                            <div className="flex items-center justify-between py-3 border-b">
                                <div>
                                    <p className="font-medium">{isCandidate ? 'Job Alerts' : 'Candidate Alerts'}</p>
                                    <p className="text-sm text-gray-500">
                                        {isCandidate ? 'Get notified about matching jobs' : 'Get notified about candidate applications'}
                                    </p>
                                </div>
                                <Switch
                                    checked={notificationSettings.jobAlerts}
                                    onCheckedChange={(checked) => setNotificationSettings({...notificationSettings, jobAlerts: checked})}
                                    disabled={!notificationSettings.emailNotifications}
                                />
                            </div>
                            <div className="flex items-center justify-between py-3 border-b">
                                <div>
                                    <p className="font-medium">Application Updates</p>
                                    <p className="text-sm text-gray-500">
                                        {isCandidate ? 'Get notified about your application status' : 'Get notified about candidate applications'}
                                    </p>
                                </div>
                                <Switch
                                    checked={notificationSettings.applicationUpdates}
                                    onCheckedChange={(checked) => setNotificationSettings({...notificationSettings, applicationUpdates: checked})}
                                    disabled={!notificationSettings.emailNotifications}
                                />
                            </div>
                            <div className="flex items-center justify-between py-3 border-b">
                                <div>
                                    <p className="font-medium">Message Notifications</p>
                                    <p className="text-sm text-gray-500">Get notified when you receive new messages</p>
                                </div>
                                <Switch
                                    checked={notificationSettings.messageNotifications}
                                    onCheckedChange={(checked) => setNotificationSettings({...notificationSettings, messageNotifications: checked})}
                                    disabled={!notificationSettings.emailNotifications}
                                />
                            </div>
                            <div className="flex items-center justify-between py-3">
                                <div>
                                    <p className="font-medium">Marketing Emails</p>
                                    <p className="text-sm text-gray-500">Receive tips, updates, and promotions</p>
                                </div>
                                <Switch
                                    checked={notificationSettings.marketingEmails}
                                    onCheckedChange={(checked) => setNotificationSettings({...notificationSettings, marketingEmails: checked})}
                                />
                            </div>
                            <div className="pt-4">
                                <Button onClick={handleSaveNotifications} disabled={saving} className="bg-gradient-to-r from-primary to-primary/90">
                                    {saving ? <Loader2 className="w-4 h-4 mr-2 animate-spin" /> : <Save className="w-4 h-4 mr-2" />}
                                    Save Settings
                                </Button>
                            </div>
                        </CardContent>
                    </Card>
                </TabsContent>

                <TabsContent value="security">
                    <Card>
                        <CardHeader>
                            <CardTitle>Security Settings</CardTitle>
                            <CardDescription>Manage your password and security preferences</CardDescription>
                        </CardHeader>
                        <CardContent className="space-y-4">
                            <div className="space-y-4">
                                <div>
                                    <Label>Current Password</Label>
                                    <div className="relative mt-1">
                                        <Input
                                            type={showPassword ? "text" : "password"}
                                            value={securitySettings.currentPassword}
                                            onChange={(e) => setSecuritySettings({...securitySettings, currentPassword: e.target.value})}
                                            placeholder="Enter your current password"
                                        />
                                        <button
                                            type="button"
                                            onClick={() => setShowPassword(!showPassword)}
                                            className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-500"
                                        >
                                            {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                                        </button>
                                    </div>
                                </div>
                                <div>
                                    <Label>New Password</Label>
                                    <Input
                                        type={showPassword ? "text" : "password"}
                                        value={securitySettings.newPassword}
                                        onChange={(e) => setSecuritySettings({...securitySettings, newPassword: e.target.value})}
                                        placeholder="Enter new password (min. 6 characters)"
                                        className="mt-1"
                                    />
                                </div>
                                <div>
                                    <Label>Confirm New Password</Label>
                                    <Input
                                        type={showPassword ? "text" : "password"}
                                        value={securitySettings.confirmPassword}
                                        onChange={(e) => setSecuritySettings({...securitySettings, confirmPassword: e.target.value})}
                                        placeholder="Confirm your new password"
                                        className="mt-1"
                                    />
                                </div>
                            </div>
                            <div className="pt-4">
                                <Button onClick={handleUpdatePassword} disabled={saving || !securitySettings.currentPassword || !securitySettings.newPassword} className="bg-gradient-to-r from-primary to-primary/90">
                                    {saving ? <Loader2 className="w-4 h-4 mr-2 animate-spin" /> : <Lock className="w-4 h-4 mr-2" />}
                                    Update Password
                                </Button>
                            </div>
                        </CardContent>
                    </Card>
                </TabsContent>

                <TabsContent value="privacy">
                    <Card>
                        <CardHeader>
                            <CardTitle>Privacy Settings</CardTitle>
                            <CardDescription>Control your privacy preferences</CardDescription>
                        </CardHeader>
                        <CardContent className="space-y-4">
                            <div className="flex items-center justify-between py-3 border-b">
                                <div>
                                    <p className="font-medium">Show Email on Profile</p>
                                    <p className="text-sm text-gray-500">Display your email address on your profile</p>
                                </div>
                                <Switch
                                    checked={privacySettings.showEmailOnProfile}
                                    onCheckedChange={(checked) => setPrivacySettings({...privacySettings, showEmailOnProfile: checked})}
                                />
                            </div>
                            <div className="flex items-center justify-between py-3 border-b">
                                <div>
                                    <p className="font-medium">Show Phone on Profile</p>
                                    <p className="text-sm text-gray-500">Display your phone number on your profile</p>
                                </div>
                                <Switch
                                    checked={privacySettings.showPhoneOnProfile}
                                    onCheckedChange={(checked) => setPrivacySettings({...privacySettings, showPhoneOnProfile: checked})}
                                />
                            </div>
                            <div className="flex items-center justify-between py-3 border-b">
                                <div>
                                    <p className="font-medium">
                                        {isCandidate ? 'Allow Messages from Companies' : 'Allow Messages from Candidates'}
                                    </p>
                                    <p className="text-sm text-gray-500">
                                        {isCandidate ? 'Let companies send you direct messages' : 'Let candidates send you direct messages'}
                                    </p>
                                </div>
                                <Switch
                                    checked={privacySettings.allowMessagesFromCompanies}
                                    onCheckedChange={(checked) => setPrivacySettings({...privacySettings, allowMessagesFromCompanies: checked})}
                                />
                            </div>
                            <div className="flex items-center justify-between py-3">
                                <div>
                                    <p className="font-medium">Share Profile with AI</p>
                                    <p className="text-sm text-gray-500">Allow AI to analyze your profile for better matches</p>
                                </div>
                                <Switch
                                    checked={privacySettings.shareProfileWithAI}
                                    onCheckedChange={(checked) => setPrivacySettings({...privacySettings, shareProfileWithAI: checked})}
                                />
                            </div>
                            <div className="pt-4">
                                <Button onClick={handleSavePrivacy} disabled={saving} className="bg-gradient-to-r from-primary to-primary/90">
                                    {saving ? <Loader2 className="w-4 h-4 mr-2 animate-spin" /> : <Save className="w-4 h-4 mr-2" />}
                                    Save Privacy Settings
                                </Button>
                            </div>
                        </CardContent>
                    </Card>
                </TabsContent>
            </Tabs>
        </div>
    );
};

export default SettingsPage;