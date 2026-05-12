// src/services/dashboardApi.js
import api from "./api";

// Dashboard endpoints
export const dashboardAPI = {
  // Get all dashboard stats
  getStats: () => api.get("/candidat-dashboard/stats"),
  
  // Get user applications
  getApplications: () => api.get("/candidat-dashboard/applications"),
  
  // Get saved jobs
  getSavedJobs: () => api.get("/candidat-dashboard/saved-jobs"),
  
  // Get AI recommendations
  getRecommendations: () => api.get("/candidat-dashboard/recommendations"),
  
  // Get recently viewed jobs
  getRecentlyViewed: () => api.get("/candidat-dashboard/recently-viewed"),
  
  // Get profile completion percentage
  getProfileCompletion: () => api.get("/candidat-dashboard/profile-completion"),
  
  // Get AI insights
  getInsights: () => api.get("/candidat-dashboard/insights"),
};

// Job application API
export const jobAPI = {
  apply: (offreemploiId) => api.post("/condidature", { offreemploiId }),
  saveJob: (offreemploiId) => api.post("/candidat-dashboard/save-job", { offreemploiId }),
  unsaveJob: (offreemploiId) => api.delete(`/candidat-dashboard/save-job/${offreemploiId}`),
};