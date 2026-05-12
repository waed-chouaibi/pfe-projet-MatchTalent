// src/api/endpoints.js - CORRECTED VERSION

export const API_ENDPOINTS = {
  // Admin
  ADMIN: {
    GET_ALL: '/admin',
    GET_ONE: (id) => `/admin/${id}`,
    CREATE: '/admin',
    UPDATE: (id) => `/admin/${id}`,
    DELETE: (id) => `/admin/${id}`,
  },
  
  // Dashboard
  DASHBOARD: {
    STATS: '/admin/dashboard/stats',
    USER_GROWTH: '/admin/dashboard/user-growth',
  },
  
  // Users
  USERS: {
    GET_ALL: '/admin/users',
    GET_ONE: (id) => `/admin/users/${id}`,
    BLOCK: (id) => `/admin/users/${id}/block`,
    UNBLOCK: (id) => `/admin/users/${id}/unblock`,
    DELETE: (id) => `/admin/users/${id}`,
    STATISTICS: '/admin/users/statistics',
  },
  
  // Companies
  COMPANIES: {
    GET_ALL: '/admin/companies',
    GET_ONE: (id) => `/admin/companies/${id}`,
    APPROVE: (id) => `/admin/companies/${id}/approve`,
    REJECT: (id) => `/admin/companies/${id}/reject`,
    DELETE: (id) => `/admin/companies/${id}`,
    STATISTICS: '/admin/companies/statistics',
  },
  
  // Jobs
  JOBS: {
    GET_ALL: '/admin/jobs',
    GET_ONE: (id) => `/admin/jobs/${id}`,
    APPROVE: (id) => `/admin/jobs/${id}/approve`,
    REJECT: (id) => `/admin/jobs/${id}/reject`,
    DELETE: (id) => `/admin/jobs/${id}`,
    STATISTICS: '/admin/jobs/statistics',
  },
  
  // Applications
  APPLICATIONS: {
    GET_ALL: '/admin/applications',
    GET_ONE: (id) => `/admin/applications/${id}`,
    UPDATE_STATUS: (id) => `/admin/applications/${id}/status`,
    DELETE: (id) => `/admin/applications/${id}`,
    STATISTICS: '/admin/applications/statistics',
  },
  
  // Statistics
  STATISTICS: {
    OVERVIEW: '/admin/statistics/overview',
    USERS: '/admin/statistics/users',
    JOBS: '/admin/statistics/jobs',
    APPLICATIONS: '/admin/statistics/applications',
  },
  
  // Settings
  SETTINGS: {
    GET: '/admin/settings',
    UPDATE: '/admin/settings',
    GET_AI: '/admin/settings/ai',
    UPDATE_AI: '/admin/settings/ai',
  },
  
  // Notifications
  NOTIFICATION: {
    GET_ALL: '/admin/notifications',
    MARK_READ: (id) => `/admin/notifications/${id}/read`,
    MARK_ALL_READ: '/admin/notifications/read-all',
    DELETE: (id) => `/admin/notifications/${id}`,
  }
};