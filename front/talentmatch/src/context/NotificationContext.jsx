// src/context/NotificationContext.jsx
import React, { createContext, useContext, useState, useEffect, useCallback, useRef } from 'react';
import { toast } from 'sonner';
import api from '@/services/api';
import { useAuth } from './AuthContext';

// ─── Notification type → icon + color + label ─────────────────────────────────
export const NOTIFICATION_META = {
  NOUVELLE_OFFRE:       { icon: '💼', color: '#6366f1', label: 'New Offer'   },
  CANDIDATURE_REPONDUE: { icon: '📋', color: '#10b981', label: 'Application' },
  MESSAGE:              { icon: '💬', color: '#3b82f6', label: 'Message'      },
  BADGE:                { icon: '🏆', color: '#f59e0b', label: 'Badge'        },
  RAPPEL:               { icon: '🔔', color: '#ef4444', label: 'Reminder'     },
  application:          { icon: '📝', color: '#10b981', label: 'Application' },
  interview:            { icon: '🎯', color: '#6366f1', label: 'Interview'    },
  job:                  { icon: '💾', color: '#3b82f6', label: 'Job'          },
  profile:              { icon: '👁️', color: '#8b5cf6', label: 'Profile'      },
  candidate:            { icon: '👤', color: '#f59e0b', label: 'Candidate'    },
  message:              { icon: '💬', color: '#3b82f6', label: 'Message'      },
  DEFAULT:              { icon: '📌', color: '#8b5cf6', label: 'Notification' },
};

// ─── Normalise a raw API notification into a consistent shape ─────────────────
const normalise = (raw) => {
  const type = raw.notification ?? raw.type ?? 'DEFAULT';
  const meta = NOTIFICATION_META[type] ?? NOTIFICATION_META.DEFAULT;
  return {
    id:        raw.id,
    title:     raw.titre     ?? raw.title   ?? 'Notification',
    message:   raw.contenu   ?? raw.message ?? '',
    type,
    read:      raw.lu        ?? raw.read    ?? false,
    createdAt: raw.dateEnvoi ?? raw.createdAt ?? new Date().toISOString(),
    icon:      raw.icon      ?? meta.icon,
    color:     raw.color     ?? meta.color,
    link:      raw.link      ?? null,
    _local:    raw._local    ?? false,
  };
};

const NotificationContext = createContext(null);

export const useNotifications = () => {
  const ctx = useContext(NotificationContext);
  if (!ctx) throw new Error('useNotifications must be used within a NotificationProvider');
  return ctx;
};

export const NotificationProvider = ({ children, pollingInterval = 30000 }) => {
  const [notifications, setNotifications] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [lastFetched, setLastFetched] = useState(null);
  const pollingRef = useRef(null);
  const { isAuthenticated, user } = useAuth();

  const unreadCount = notifications.filter(n => !n.read).length;

  // Persist local-only notifications to localStorage
  useEffect(() => {
    const localOnly = notifications.filter(n => n._local);
    localStorage.setItem('notifications_local', JSON.stringify(localOnly));
  }, [notifications]);

  const _loadLocalFallback = () => {
    try {
      const stored = localStorage.getItem('notifications_local');
      if (stored) {
        const parsed = JSON.parse(stored);
        setNotifications(parsed.map(n => ({ ...normalise(n), _local: true })));
      }
    } catch { /* ignore */ }
  };

  const fetchNotifications = useCallback(async (silent = false) => {
    // ✅ Don't fetch if not authenticated
    if (!isAuthenticated) {
      _loadLocalFallback();
      return;
    }

    if (!silent) setLoading(true);
    setError(null);
    try {
      const res = await api.GetNotifications();
      const raw = Array.isArray(res.data)
        ? res.data
        : (res.data?.notifications ?? res.data?.data ?? []);

      const serverNotifs = raw.map(normalise);

      setNotifications(prev => {
        const localOnly = prev.filter(n => n._local);
        return [
          ...serverNotifs,
          ...localOnly.filter(l => !serverNotifs.find(s => s.id === l.id)),
        ];
      });
      setLastFetched(new Date());
    } catch (err) {
      if (err?.response?.status === 401) {
        // Not authenticated — fall back to local
        _loadLocalFallback();
      } else if (err?.response?.status !== 404) {
        setError(err?.response?.data?.message ?? 'Failed to load notifications');
        _loadLocalFallback();
      }
    } finally {
      if (!silent) setLoading(false);
    }
  }, [isAuthenticated]);

  // Initial load + polling - only when authenticated
  useEffect(() => {
    if (isAuthenticated) {
      fetchNotifications();
      pollingRef.current = setInterval(() => fetchNotifications(true), pollingInterval);
    } else {
      _loadLocalFallback();
    }
    return () => {
      if (pollingRef.current) {
        clearInterval(pollingRef.current);
      }
    };
  }, [fetchNotifications, pollingInterval, isAuthenticated]);

  const addNotification = useCallback((notification) => {
    const newNotif = normalise({
      id:        `local_${Date.now()}`,
      createdAt: new Date().toISOString(),
      read:      false,
      _local:    true,
      ...notification,
    });

    setNotifications(prev => [newNotif, ...prev]);

    toast.info(notification.title, {
      description: notification.message,
      duration: 5000,
    });

    return newNotif.id;
  }, []);

  const pushNotification = useCallback((raw) => {
    const notif = normalise(raw);
    setNotifications(prev => [notif, ...prev]);
    toast.info(notif.title, {
      description: notif.message,
      duration: 5000,
    });
  }, []);

  const markAsRead = useCallback(async (id) => {
    setNotifications(prev =>
      prev.map(n => n.id === id ? { ...n, read: true } : n)
    );
    setNotifications(prev => {
      const notif = prev.find(n => n.id === id);
      if (notif && !notif._local && isAuthenticated) {
        api.MarkNotificationRead(id).catch(() => {
          setNotifications(ns =>
            ns.map(n => n.id === id ? { ...n, read: false } : n)
          );
        });
      }
      return prev;
    });
  }, [isAuthenticated]);

  const markAllAsRead = useCallback(async () => {
    if (!isAuthenticated) return;
    const snapshot = notifications;
    setNotifications(ns => ns.map(n => ({ ...n, read: true })));
    try {
      await api.MarkAllNotificationsRead();
    } catch {
      setNotifications(snapshot);
    }
  }, [notifications, isAuthenticated]);

  const deleteNotification = useCallback(async (id) => {
    const snapshot = notifications;
    const notif = snapshot.find(n => n.id === id);
    setNotifications(ns => ns.filter(n => n.id !== id));
    if (notif && !notif._local && isAuthenticated) {
      try {
        await api.DeleteNotification(id);
      } catch {
        setNotifications(snapshot);
      }
    }
  }, [notifications, isAuthenticated]);

  const clearAllNotifications = useCallback(async () => {
    if (!isAuthenticated) {
      setNotifications([]);
      localStorage.removeItem('notifications_local');
      return;
    }
    const snapshot = notifications;
    setNotifications([]);
    localStorage.removeItem('notifications_local');
    try {
      await api.DeleteAllNotifications();
    } catch {
      setNotifications(snapshot);
    }
  }, [notifications, isAuthenticated]);

  const getUnreadCount = useCallback(() =>
    notifications.filter(n => !n.read).length,
  [notifications]);

  // Helper creators
  const notifyApplicationSubmitted = useCallback((jobTitle, companyName) =>
    addNotification({
      type:    'application',
      title:   'Application Submitted',
      message: `Your application for ${jobTitle} at ${companyName} has been submitted successfully.`,
      icon:    '📝',
      link:    '/candidate/applications',
    }), [addNotification]);

  const notifyApplicationStatusChange = useCallback((jobTitle, status) =>
    addNotification({
      type:    'application',
      title:   'Application Status Updated',
      message: `Your application for ${jobTitle} is now ${status}.`,
      icon:    '📊',
      link:    '/candidate/applications',
    }), [addNotification]);

  const notifyInterviewScheduled = useCallback((jobTitle, companyName, date) =>
    addNotification({
      type:    'interview',
      title:   'Interview Scheduled',
      message: `You have an interview scheduled for ${jobTitle} at ${companyName} on ${date}.`,
      icon:    '🎯',
      link:    '/candidate/applications',
    }), [addNotification]);

  const notifyJobSaved = useCallback((jobTitle) =>
    addNotification({
      type:    'job',
      title:   'Job Saved',
      message: `${jobTitle} has been saved to your list.`,
      icon:    '💾',
      link:    '/candidate/saved-jobs',
    }), [addNotification]);

  const notifyProfileView = useCallback((companyName) =>
    addNotification({
      type:    'profile',
      title:   'Profile View',
      message: `${companyName} viewed your profile.`,
      icon:    '👁️',
      link:    '/profile',
    }), [addNotification]);

  const notifyNewCandidate = useCallback((candidateName, position) =>
    addNotification({
      type:    'candidate',
      title:   'New Candidate Applied',
      message: `${candidateName} applied for ${position}.`,
      icon:    '👤',
      link:    '/company/candidates',
    }), [addNotification]);

  const notifyMessageReceived = useCallback((senderName) =>
    addNotification({
      type:    'message',
      title:   'New Message',
      message: `You have a new message from ${senderName}.`,
      icon:    '💬',
      link:    '/company/messages',
    }), [addNotification]);

  return (
    <NotificationContext.Provider value={{
      notifications,
      unreadCount,
      loading,
      error,
      lastFetched,
      addNotification,
      pushNotification,
      fetchNotifications,
      markAsRead,
      markAllAsRead,
      deleteNotification,
      clearAllNotifications,
      getUnreadCount,
      notifyApplicationSubmitted,
      notifyApplicationStatusChange,
      notifyInterviewScheduled,
      notifyJobSaved,
      notifyProfileView,
      notifyNewCandidate,
      notifyMessageReceived,
    }}>
      {children}
    </NotificationContext.Provider>
  );
};

export default NotificationContext;