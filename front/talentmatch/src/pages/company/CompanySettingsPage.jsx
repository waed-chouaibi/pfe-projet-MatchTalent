// src/pages/company/CompanySettingsPage.jsx - CORRECTED (removed duplicate import)
import React, { useState, useEffect } from 'react';
import { useAuth } from "@/context/AuthContext";
import { toast } from 'sonner';
import API from '@/services/api'; // ✅ Keep ONLY this import
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Switch } from '@/components/ui/switch';
import { Building2, Bell, Lock, Globe, Mail, Save, Loader2, Eye, EyeOff } from 'lucide-react';

// ❌ REMOVED duplicate: import API from "@/services/api";

const CompanySettingsPage = () => {
    const { user } = useAuth();
    const [loading, setLoading] = useState(false);
    const [saving, setSaving] = useState(false);
    const [showPassword, setShowPassword] = useState(false);
    
    // General Settings
    const [generalSettings, setGeneralSettings] = useState({
        companyName: '',
        email: '',
        phone: '',
        website: '',
        timezone: 'UTC',
        dateFormat: 'MM/DD/YYYY',
    });
    
    // Notification Settings
    const [notificationSettings, setNotificationSettings] = useState({
        emailNotifications: true,
        jobApplicationAlerts: true,
        candidateMessages: true,
        interviewReminders: true,
        marketingEmails: false,
        weeklyDigest: true,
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
        allowMessagesFromCandidates: true,
        shareAnalyticsData: true,
    });

    useEffect(() => {
        loadSettings();
    }, []);

    const loadSettings = async () => {
        setLoading(true);
        try {
            // Try to load from API
            const response = await API.GetSettings();
            if (response.data?.success && response.data?.data) {
                const settings = response.data.data;
                setGeneralSettings({
                    companyName: settings.companyName || user?.nomEntreprise || '',
                    email: settings.email || user?.email || '',
                    phone: settings.phone || user?.telephone || '',
                    website: settings.website || user?.website || '',
                    timezone: settings.timezone || 'UTC',
                    dateFormat: settings.dateFormat || 'MM/DD/YYYY',
                });
                
                setNotificationSettings({
                    emailNotifications: settings.emailNotifications !== false,
                    jobApplicationAlerts: settings.jobApplicationAlerts !== false,
                    candidateMessages: settings.candidateMessages !== false,
                    interviewReminders: settings.interviewReminders !== false,
                    marketingEmails: settings.marketingEmails || false,
                    weeklyDigest: settings.weeklyDigest !== false,
                });
                
                setPrivacySettings({
                    showEmailOnProfile: settings.showEmailOnProfile !== false,
                    showPhoneOnProfile: settings.showPhoneOnProfile || false,
                    allowMessagesFromCandidates: settings.allowMessagesFromCandidates !== false,
                    shareAnalyticsData: settings.shareAnalyticsData !== false,
                });
            } else {
                // Fallback to user data from localStorage
                setGeneralSettings({
                    companyName: user?.nomEntreprise || '',
                    email: user?.email || '',
                    phone: user?.telephone || '',
                    website: user?.website || '',
                    timezone: 'UTC',
                    dateFormat: 'MM/DD/YYYY',
                });
            }
        } catch (error) {
            console.error('Error loading settings:', error);
            // Fallback to user data
            setGeneralSettings({
                companyName: user?.nomEntreprise || '',
                email: user?.email || '',
                phone: user?.telephone || '',
                website: user?.website || '',
                timezone: 'UTC',
                dateFormat: 'MM/DD/YYYY',
            });
        } finally {
            setLoading(false);
        }
    };

    const handleSaveGeneral = async () => {
        setSaving(true);
        try {
            await API.UpdateSettings({
                companyName: generalSettings.companyName,
                email: generalSettings.email,
                phone: generalSettings.phone,
                website: generalSettings.website,
                timezone: generalSettings.timezone,
                dateFormat: generalSettings.dateFormat,
            });
            toast.success('General settings saved successfully');
        } catch (error) {
            console.error('Error saving general settings:', error);
            toast.error('Failed to save general settings');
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
            console.error('Error saving notification settings:', error);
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
            console.error('Error updating password:', error);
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
            console.error('Error saving privacy settings:', error);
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

    return (
        <div className="max-w-4xl mx-auto py-8 px-4">
            <div className="mb-8">
                <h1 className="text-3xl font-bold text-gray-900">Company Settings</h1>
                <p className="text-gray-600 mt-2">Manage your company account settings and preferences</p>
            </div>

            <Tabs defaultValue="general" className="space-y-6">
                <TabsList className="bg-gray-100 p-1 rounded-lg">
                    <TabsTrigger value="general" className="data-[state=active]:bg-white rounded-md px-4 py-2">
                        <Building2 className="w-4 h-4 mr-2" />
                        General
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

                {/* General Settings Tab */}
                <TabsContent value="general">
                    <Card>
                        <CardHeader>
                            <CardTitle>General Information</CardTitle>
                            <CardDescription>
                                Update your company's basic information
                            </CardDescription>
                        </CardHeader>
                        <CardContent className="space-y-4">
                            <div className="grid md:grid-cols-2 gap-4">
                                <div>
                                    <Label>Company Name</Label>
                                    <Input
                                        value={generalSettings.companyName}
                                        onChange={(e) => setGeneralSettings({...generalSettings, companyName: e.target.value})}
                                        className="mt-1"
                                        placeholder="Your company name"
                                    />
                                </div>
                                <div>
                                    <Label>Email Address</Label>
                                    <Input
                                        type="email"
                                        value={generalSettings.email}
                                        onChange={(e) => setGeneralSettings({...generalSettings, email: e.target.value})}
                                        className="mt-1"
                                        placeholder="contact@company.com"
                                    />
                                </div>
                                <div>
                                    <Label>Phone Number</Label>
                                    <Input
                                        value={generalSettings.phone}
                                        onChange={(e) => setGeneralSettings({...generalSettings, phone: e.target.value})}
                                        className="mt-1"
                                        placeholder="+1 (555) 123-4567"
                                    />
                                </div>
                                <div>
                                    <Label>Website</Label>
                                    <Input
                                        value={generalSettings.website}
                                        onChange={(e) => setGeneralSettings({...generalSettings, website: e.target.value})}
                                        className="mt-1"
                                        placeholder="https://www.company.com"
                                    />
                                </div>
                                <div>
                                    <Label>Timezone</Label>
                                    <select
                                        value={generalSettings.timezone}
                                        onChange={(e) => setGeneralSettings({...generalSettings, timezone: e.target.value})}
                                        className="w-full mt-1 px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-primary"
                                    >
                                        <option value="UTC">UTC</option>
                                        <option value="America/New_York">Eastern Time (ET)</option>
                                        <option value="America/Chicago">Central Time (CT)</option>
                                        <option value="America/Denver">Mountain Time (MT)</option>
                                        <option value="America/Los_Angeles">Pacific Time (PT)</option>
                                        <option value="Europe/London">GMT (London)</option>
                                        <option value="Europe/Paris">CET (Paris)</option>
                                        <option value="Asia/Dubai">GST (Dubai)</option>
                                        <option value="Asia/Tokyo">JST (Tokyo)</option>
                                        <option value="Australia/Sydney">AEDT (Sydney)</option>
                                    </select>
                                </div>
                                <div>
                                    <Label>Date Format</Label>
                                    <select
                                        value={generalSettings.dateFormat}
                                        onChange={(e) => setGeneralSettings({...generalSettings, dateFormat: e.target.value})}
                                        className="w-full mt-1 px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-primary"
                                    >
                                        <option value="MM/DD/YYYY">MM/DD/YYYY</option>
                                        <option value="DD/MM/YYYY">DD/MM/YYYY</option>
                                        <option value="YYYY-MM-DD">YYYY-MM-DD</option>
                                    </select>
                                </div>
                            </div>
                            <div className="pt-4">
                                <Button onClick={handleSaveGeneral} disabled={saving} className="bg-gradient-to-r from-primary to-primary/90">
                                    {saving ? <Loader2 className="w-4 h-4 mr-2 animate-spin" /> : <Save className="w-4 h-4 mr-2" />}
                                    Save Changes
                                </Button>
                            </div>
                        </CardContent>
                    </Card>
                </TabsContent>

                {/* Notifications Tab */}
                <TabsContent value="notifications">
                    <Card>
                        <CardHeader>
                            <CardTitle>Notification Preferences</CardTitle>
                            <CardDescription>
                                Choose how you want to receive notifications
                            </CardDescription>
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
                                    <p className="font-medium">Job Application Alerts</p>
                                    <p className="text-sm text-gray-500">Get notified when candidates apply to your jobs</p>
                                </div>
                                <Switch
                                    checked={notificationSettings.jobApplicationAlerts}
                                    onCheckedChange={(checked) => setNotificationSettings({...notificationSettings, jobApplicationAlerts: checked})}
                                    disabled={!notificationSettings.emailNotifications}
                                />
                            </div>
                            <div className="flex items-center justify-between py-3 border-b">
                                <div>
                                    <p className="font-medium">Candidate Messages</p>
                                    <p className="text-sm text-gray-500">Get notified when candidates message you</p>
                                </div>
                                <Switch
                                    checked={notificationSettings.candidateMessages}
                                    onCheckedChange={(checked) => setNotificationSettings({...notificationSettings, candidateMessages: checked})}
                                    disabled={!notificationSettings.emailNotifications}
                                />
                            </div>
                            <div className="flex items-center justify-between py-3 border-b">
                                <div>
                                    <p className="font-medium">Interview Reminders</p>
                                    <p className="text-sm text-gray-500">Receive reminders for upcoming interviews</p>
                                </div>
                                <Switch
                                    checked={notificationSettings.interviewReminders}
                                    onCheckedChange={(checked) => setNotificationSettings({...notificationSettings, interviewReminders: checked})}
                                    disabled={!notificationSettings.emailNotifications}
                                />
                            </div>
                            <div className="flex items-center justify-between py-3 border-b">
                                <div>
                                    <p className="font-medium">Marketing Emails</p>
                                    <p className="text-sm text-gray-500">Receive tips, updates, and promotions</p>
                                </div>
                                <Switch
                                    checked={notificationSettings.marketingEmails}
                                    onCheckedChange={(checked) => setNotificationSettings({...notificationSettings, marketingEmails: checked})}
                                />
                            </div>
                            <div className="flex items-center justify-between py-3">
                                <div>
                                    <p className="font-medium">Weekly Digest</p>
                                    <p className="text-sm text-gray-500">Receive a weekly summary of your account activity</p>
                                </div>
                                <Switch
                                    checked={notificationSettings.weeklyDigest}
                                    onCheckedChange={(checked) => setNotificationSettings({...notificationSettings, weeklyDigest: checked})}
                                    disabled={!notificationSettings.emailNotifications}
                                />
                            </div>
                            <div className="pt-4">
                                <Button onClick={handleSaveNotifications} disabled={saving} className="bg-gradient-to-r from-primary to-primary/90">
                                    {saving ? <Loader2 className="w-4 h-4 mr-2 animate-spin" /> : <Save className="w-4 h-4 mr-2" />}
                                    Save Notification Settings
                                </Button>
                            </div>
                        </CardContent>
                    </Card>
                </TabsContent>

                {/* Security Tab */}
                <TabsContent value="security">
                    <Card>
                        <CardHeader>
                            <CardTitle>Security Settings</CardTitle>
                            <CardDescription>
                                Manage your password and security preferences
                            </CardDescription>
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
                            <div className="flex items-center justify-between py-3 border-t pt-4">
                                <div>
                                    <p className="font-medium">Two-Factor Authentication</p>
                                    <p className="text-sm text-gray-500">Add an extra layer of security to your account</p>
                                </div>
                                <Switch
                                    checked={securitySettings.twoFactorAuth}
                                    onCheckedChange={(checked) => setSecuritySettings({...securitySettings, twoFactorAuth: checked})}
                                />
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

                {/* Privacy Tab */}
                <TabsContent value="privacy">
                    <Card>
                        <CardHeader>
                            <CardTitle>Privacy Settings</CardTitle>
                            <CardDescription>
                                Control who can see your company information
                            </CardDescription>
                        </CardHeader>
                        <CardContent className="space-y-4">
                            <div className="flex items-center justify-between py-3 border-b">
                                <div>
                                    <p className="font-medium">Show Email on Profile</p>
                                    <p className="text-sm text-gray-500">Display your email address on your company profile</p>
                                </div>
                                <Switch
                                    checked={privacySettings.showEmailOnProfile}
                                    onCheckedChange={(checked) => setPrivacySettings({...privacySettings, showEmailOnProfile: checked})}
                                />
                            </div>
                            <div className="flex items-center justify-between py-3 border-b">
                                <div>
                                    <p className="font-medium">Show Phone on Profile</p>
                                    <p className="text-sm text-gray-500">Display your phone number on your company profile</p>
                                </div>
                                <Switch
                                    checked={privacySettings.showPhoneOnProfile}
                                    onCheckedChange={(checked) => setPrivacySettings({...privacySettings, showPhoneOnProfile: checked})}
                                />
                            </div>
                            <div className="flex items-center justify-between py-3 border-b">
                                <div>
                                    <p className="font-medium">Allow Messages from Candidates</p>
                                    <p className="text-sm text-gray-500">Let candidates send you direct messages</p>
                                </div>
                                <Switch
                                    checked={privacySettings.allowMessagesFromCandidates}
                                    onCheckedChange={(checked) => setPrivacySettings({...privacySettings, allowMessagesFromCandidates: checked})}
                                />
                            </div>
                            <div className="flex items-center justify-between py-3">
                                <div>
                                    <p className="font-medium">Share Analytics Data</p>
                                    <p className="text-sm text-gray-500">Help us improve by sharing anonymous usage data</p>
                                </div>
                                <Switch
                                    checked={privacySettings.shareAnalyticsData}
                                    onCheckedChange={(checked) => setPrivacySettings({...privacySettings, shareAnalyticsData: checked})}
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

export default CompanySettingsPage;