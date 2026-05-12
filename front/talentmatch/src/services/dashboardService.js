// src/services/dashboardService.js
import axiosContext from "./axiosContext";

// ==================== CANDIDATE DASHBOARD ENDPOINTS ====================

/**
 * Get candidate dashboard statistics
 * @returns {Promise} { totalApplications, pendingApplications, interviewsScheduled, profileViews, averageMatchScore }
 */
export const getDashboardStats = () => {
    return axiosContext.get('/candidat-dashboard/stats');
};

/**
 * Get candidate applications
 * @returns {Promise} Array of applications with job details
 */
export const getDashboardApplications = () => {
    return axiosContext.get('/candidat-dashboard/applications');
};

/**
 * Get saved jobs
 * @returns {Promise} Array of saved jobs
 */
export const getDashboardSavedJobs = () => {
    return axiosContext.get('/candidat-dashboard/saved-jobs');
};

/**
 * Get AI job recommendations
 * @returns {Promise} Array of recommended jobs with match scores
 */
export const getDashboardRecommendations = () => {
    return axiosContext.get('/candidat-dashboard/recommendations');
};

/**
 * Get recently viewed jobs
 * @returns {Promise} Array of recently viewed jobs
 */
export const getDashboardRecentlyViewed = () => {
    return axiosContext.get('/candidat-dashboard/recently-viewed');
};

/**
 * Get profile completion percentage
 * @returns {Promise} { percentage, missingFields }
 */
export const getDashboardProfileCompletion = () => {
    return axiosContext.get('/candidat-dashboard/profile-completion');
};

/**
 * Get AI insights
 * @returns {Promise} Array of insights
 */
export const getDashboardInsights = () => {
    return axiosContext.get('/candidat-dashboard/insights');
};

// ==================== JOB APPLICATION ENDPOINTS ====================

/**
 * Apply to a job
 * @param {number} offreemploiId - Job offer ID
 * @returns {Promise} Application result
 */
export const applyToJob = (offreemploiId) => {
    return axiosContext.post('/condidature', { offreemploiId });
};

/**
 * Save a job
 * @param {number} jobId - Job ID
 * @returns {Promise} Save result
 */
export const saveJob = (jobId) => {
    // Check if endpoint exists, otherwise use the existing one
    return axiosContext.post('/jobs/save', { jobId });
};

/**
 * Unsave a job
 * @param {number} jobId - Job ID
 * @returns {Promise} Unsave result
 */
export const unsaveJob = (jobId) => {
    return axiosContext.delete('/jobs/save', { data: { jobId } });
};

/**
 * Get all saved jobs
 * @returns {Promise} Array of saved jobs
 */
export const getSavedJobs = () => {
    return axiosContext.get('/jobs/saved');
};