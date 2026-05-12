// src/services/api.js - COMPLETE CORRECTED VERSION
import axiosContext from "./axiosContext"

// Helper function to handle responses consistently
const handleResponse = (response) => {
  return response.data
}

// Helper function to handle errors consistently
const handleError = (error) => {
  console.error('API Error:', error.response?.data || error.message)
  throw error
}

// ==================== AUTH ENDPOINTS ====================
const Login = (data) => axiosContext.post('/auth/signin', data)

const Register = (data, role) => {
    if (role === 'candidate') {
        return axiosContext.post('/candidat', data)
    } else if (role === 'company') {
        return axiosContext.post('/entreprises', data)
    }
    return axiosContext.post('/auth/signup', { ...data, role })
}

const ForgetLogin = (data) => axiosContext.post('/auth/forgetpassword', data)

const Reset = (token, data) => axiosContext.post(`/auth/reset/${token}`, data)

const updatePassword = (id, oldPassword, newPassword) => 
    axiosContext.put(`/auth/update-password/${id}`, { oldPassword, newPassword })

const logout = () => axiosContext.post('/auth/logout')

const refreshToken = () => axiosContext.post('/auth/refresh')

const verifyEmail = (token) => axiosContext.get(`/auth/verify-email/${token}`)

// ==================== PROFILE ENDPOINTS ====================
const GetMyProfile = () => axiosContext.get('/profile/me')
const UpdateProfile = (data) => axiosContext.put('/profile/update', data)
const GetProfileById = (userId) => axiosContext.get(`/profile/${userId}`)

// ==================== CANDIDATE ENDPOINTS ====================
const RegisterCandidate = (data) => {
    if (data instanceof FormData) {
        return axiosContext.post('/candidat', data, {
            headers: {
                'Content-Type': 'multipart/form-data'
            }
        })
    }
    return axiosContext.post('/candidat', data)
}

const GetCandidateProfile = () => axiosContext.get('/candidat/profile')
const UpdateCandidateProfile = (data) => axiosContext.put('/candidat/profile', data)

const UploadCV = (formData) => axiosContext.post('/candidat/upload-cv', formData, {
    headers: { 'Content-Type': 'multipart/form-data' }
})
const GetCV = () => axiosContext.get('/candidat/cv')
const DeleteCV = () => axiosContext.delete('/candidat/cv')

// Skills
const AddSkill = (skill) => axiosContext.post('/candidat/skills', { nom: skill })
const RemoveSkill = (skill) => axiosContext.delete('/candidat/skills', { data: { nom: skill } })
const GetSkills = () => axiosContext.get('/candidat/skills')

// Experience
const AddExperience = (experience) => axiosContext.post('/candidat/experience', experience)
const UpdateExperience = (id, experience) => axiosContext.put(`/candidat/experience/${id}`, experience)
const DeleteExperience = (id) => axiosContext.delete(`/candidat/experience/${id}`)
const GetExperiences = () => axiosContext.get('/candidat/experience')

// Education
const AddEducation = (education) => axiosContext.post('/candidat/education', education)
const UpdateEducation = (id, education) => axiosContext.put(`/candidat/education/${id}`, education)
const DeleteEducation = (id) => axiosContext.delete(`/candidat/education/${id}`)
const GetEducations = () => axiosContext.get('/candidat/education')

// Candidate Dashboard
const GetCandidateStats = () => axiosContext.get('/candidate/stats')
const GetCandidateJobApplications = () => axiosContext.get('/candidate/applications')
const WithdrawApplication = (applicationId) => axiosContext.put('/candidate/applications/withdraw', { applicationId })

// ==================== CANDIDATE DASHBOARD ENDPOINTS ====================
const GetCandidatStats = () => axiosContext.get('/candidat-dashboard/stats')
const GetCandidatApplications = () => axiosContext.get('/candidat-dashboard/applications')
const GetCandidatRecommendations = () => axiosContext.get('/candidat-dashboard/recommendations')
const GetCandidatInsights = () => axiosContext.get('/candidat-dashboard/insights')
const GetCandidatSavedJobs = () => axiosContext.get('/candidat-dashboard/saved-jobs')
const GetCandidatRecentlyViewed = () => axiosContext.get('/candidat-dashboard/recently-viewed')
const GetCandidatProfileCompletion = () => axiosContext.get('/candidat-dashboard/profile-completion')

// ==================== RECOMMENDATIONS ENDPOINTS ====================
const GetRecommendations = (candidatId) => axiosContext.get(`/recommendations/candidate/${candidatId}`)
const MarkRecommendationAsViewed = (recommendationId) => axiosContext.patch(`/recommendations/${recommendationId}/view`)
const MarkRecommendationAsApplied = (recommendationId) => axiosContext.patch(`/recommendations/${recommendationId}/apply`)
const CreateRecommendation = (data) => axiosContext.post('/recommendations', data)

// ==================== RECENTLY VIEWED ENDPOINTS ====================
const AddToRecentlyViewed = (data) => axiosContext.post('/candidat/recently-viewed', data)
const RemoveFromRecentlyViewed = (jobId) => axiosContext.delete(`/candidat/recently-viewed/${jobId}`)
const ClearAllRecentlyViewed = () => axiosContext.delete('/candidat/recently-viewed/all')

// ==================== COMPANY ENDPOINTS (Protected) ====================
const RegisterCompany = (data) => axiosContext.post('/entreprises', data)
const GetCompanyProfile = () => axiosContext.get('/entreprises/profile/me')
const UpdateCompanyProfile = (id, data) => axiosContext.patch(`/entreprises/${id}`, data)
const UploadCompanyLogo = (formData) => axiosContext.post('/entreprise/upload-logo', formData, {
    headers: { 'Content-Type': 'multipart/form-data' }
})

// Jobs Management (Protected)
const PostJob = (data) => axiosContext.post('/offreemploi', data)

const GetCompanyJobs = async () => {
    console.log('📤 Fetching company jobs...')
    try {
        const response = await axiosContext.get('/entreprises/jobs')
        return response
    } catch (error) {
        if (error.response?.status === 401 || error.response?.status === 404) {
            try {
                const backupResponse = await axiosContext.get('/entreprises/my-jobs')
                return backupResponse
            } catch (backupError) {
                throw backupError
            }
        }
        throw error
    }
}

const GetCompanyJobById = (id) => axiosContext.get(`/entreprises/jobs/${id}`)
const UpdateJob = (id, data) => axiosContext.put(`/entreprises/jobs/${id}`, data)
const DeleteJob = (id) => axiosContext.delete(`/entreprises/jobs/${id}`)

// Candidates Management (Protected)
const GetCompanyCandidates = (jobId = null) => {
    const url = jobId ? `/entreprises/candidates?jobId=${jobId}` : '/entreprises/candidates'
    return axiosContext.get(url)
}

const GetCandidateById = (candidateId) => axiosContext.get(`/entreprises/candidates/${candidateId}`)
const UpdateCandidateStatus = (candidateId, status, jobId) => 
    axiosContext.put('/entreprises/candidates/status', { candidateId, status, jobId })
const GetCompanyJobApplications = (jobId) => axiosContext.get(`/entreprises/applications${jobId ? `?jobId=${jobId}` : ''}`)
const GetCompanyStats = () => axiosContext.get('/entreprises/stats/dashboard')

// ==================== COMPANY INTERVIEW ENDPOINTS ====================
const GetCompanyInterviews = () => axiosContext.get('/company-interviews/company')
const GetUpcomingInterviews = () => axiosContext.get('/company-interviews/upcoming')
const GetInterviewStats = () => axiosContext.get('/company-interviews/stats')
const GetInterviewById = (id) => axiosContext.get(`/company-interviews/${id}`)
const CreateInterview = (data) => axiosContext.post('/company-interviews', data)
const UpdateInterview = (id, data) => axiosContext.patch(`/company-interviews/${id}`, data)
const UpdateInterviewStatus = (id, status) => axiosContext.patch(`/company-interviews/${id}/status`, { status })
const RescheduleInterview = (id, date, time) => axiosContext.patch(`/company-interviews/${id}/reschedule`, { date, time })
const DeleteInterview = (id) => axiosContext.delete(`/company-interviews/${id}`)

// ==================== COMPANY ANALYTICS ENDPOINTS ====================
const GetCompanyAnalyticsStats = () => axiosContext.get('/company-analytics/company/stats')
const GetCompanyChartData = (period = '30d') => axiosContext.get(`/company-analytics/company/chart?period=${period}`)
const GetCompanyAnalytics = () => axiosContext.get('/company-analytics/company')
const CreateAnalytic = (data) => axiosContext.post('/company-analytics', data)
const GetAnalyticById = (id) => axiosContext.get(`/company-analytics/${id}`)
const UpdateAnalytic = (id, data) => axiosContext.patch(`/company-analytics/${id}`, data)
const DeleteAnalytic = (id) => axiosContext.delete(`/company-analytics/${id}`)

// ==================== COMPANY DASHBOARD ENDPOINTS ====================
const GetCompanyDashboardStats = (companyId) => axiosContext.get(`/entreprise-dashboard/${companyId}/stats`)
const GetCompanyDashboardJobs = (companyId) => axiosContext.get(`/entreprise-dashboard/${companyId}/jobs`)
const GetCompanyDashboardCandidates = (companyId, jobId = null) => {
    const url = jobId ? `/entreprise-dashboard/${companyId}/candidates?jobId=${jobId}` : `/entreprise-dashboard/${companyId}/candidates`
    return axiosContext.get(url)
}
const GetCompanyDashboardInsight = (companyId) => axiosContext.get(`/entreprise-dashboard/${companyId}/insight`)
const IncrementJobView = (jobId) => axiosContext.post(`/entreprise-dashboard/jobs/${jobId}/view`)

// ==================== COMPANIES ENDPOINTS (Public) ====================
const GetCompanies = (params = {}) => {
    const cleanParams = Object.fromEntries(
        Object.entries(params).filter(([, v]) => v !== undefined && v !== null && v !== '')
    )
    const query = new URLSearchParams(cleanParams).toString()
    return axiosContext.get(`/entreprises${query ? `?${query}` : ''}`)
}
const GetFeaturedCompanies = () => axiosContext.get('/entreprises/featured')
const GetCompanyById = (id) => axiosContext.get(`/entreprises/${id}`)
const SearchCompanies = (query) => axiosContext.get(`/entreprises/search?q=${encodeURIComponent(query)}`)
const GetCompaniesByIndustry = (industry) => axiosContext.get(`/entreprises/industry/${encodeURIComponent(industry)}`)
const GetIndustries = () => axiosContext.get('/entreprises/industries')

// ==================== JOB ENDPOINTS (Public) ====================
const GetAllJobs = (filters = {}) => {
    const params = new URLSearchParams(filters).toString()
    return axiosContext.get(`/offreemploi${params ? `?${params}` : ''}`)
}
const GetFeaturedJobs = () => axiosContext.get('/jobs/featured')
const GetJobDetails = (id) => axiosContext.get(`/offreemploi/${id}`)
const SearchJobs = (query, filters = {}) => {
    const params = new URLSearchParams({ q: query, ...filters }).toString()
    return axiosContext.get(`/offreemploi/search?${params}`)
}
const GetJobsByCategory = (category) => axiosContext.get(`/jobs/category/${category}`)
const GetJobsByLocation = (location) => axiosContext.get(`/offreemploi/location/${location}`)
const GetJobsByCompany = (companyId) => axiosContext.get(`/offreemploi/company/${companyId}`)
const GetRecommendedJobs = (limit = 10) => axiosContext.get(`/jobs/recommended?limit=${limit}`)

// ✅ FIXED: ApplyToJob - Properly structure the data for backend
const ApplyToJob = (jobId, applicationData) => {
    // Ensure the data structure matches what the backend expects
    const payload = {
        offreemploiId: jobId,
        candidatId: applicationData.candidatId,
        dateCandidature: applicationData.dateCandidature || new Date().toISOString(),
        statut: applicationData.statut || "pending",
        scoreCompatibilite: applicationData.scoreCompatibilite || 75,
    };
    
    return axiosContext.post('/condidature', payload);
}

const GetUserJobApplications = () => axiosContext.get('/condidature/candidat')

// ==================== SAVED JOBS ENDPOINTS ====================
const SaveJob = (jobId) => axiosContext.post('/savedjobs', { jobId })
const UnsaveJob = (jobId) => axiosContext.delete(`/savedjobs/${jobId}`)
const GetSavedJobs = () => axiosContext.get('/savedjobs')
const CheckJobSaved = (jobId) => axiosContext.get(`/savedjobs/check/${jobId}`)

// ==================== SMART SEARCH ENDPOINT ====================
const SmartSearchJobs = (params) => {
    const queryParams = new URLSearchParams()
    if (params.search) queryParams.append('search', params.search)
    if (params.lat) queryParams.append('lat', params.lat)
    if (params.lng) queryParams.append('lng', params.lng)
    if (params.radius) queryParams.append('radius', params.radius)
    if (params.city) queryParams.append('city', params.city)
    if (params.country) queryParams.append('country', params.country)
    if (params.page) queryParams.append('page', params.page)
    if (params.limit) queryParams.append('limit', params.limit)
    if (params.sortBy) queryParams.append('sortBy', params.sortBy)
    
    return axiosContext.get(`/jobsbylocation/smart?${queryParams.toString()}`)
}

// ==================== JOBS BY LOCATION ENDPOINTS ====================
const GetCitiesWithJobs = () => axiosContext.get('/jobsbylocation/cities')
const GetJobsByCity = (city) => axiosContext.get(`/jobsbylocation/city/${city}`)
const GetAllJobsByLocation = () => axiosContext.get('/jobsbylocation')

// ==================== SETTINGS ENDPOINTS ====================
const GetSettings = () => axiosContext.get('/settings/me')
const UpdateSettings = (data) => axiosContext.patch('/settings', data)

// ==================== INTERVIEW ENDPOINTS (Legacy) ====================
const GetEntretien = () => axiosContext.get('/entretien')
const GetInterviewByIdLegacy = (id) => axiosContext.get(`/entretien/${id}`)
const ScheduleInterviewLegacy = (data) => axiosContext.post('/entretien', data)
const UpdateInterviewStatusLegacy = (id, status) => axiosContext.put(`/entretien/${id}`, { status })
const CancelInterviewLegacy = (id) => axiosContext.delete(`/entretien/${id}`)
const GetInterviewsByCandidate = () => axiosContext.get('/entretien/candidate')
const GetInterviewsByCompany = () => axiosContext.get('/entretien/company')

// ==================== USER ENDPOINTS ====================
const GetUserProfile = () => axiosContext.get('/user/profile')
const UpdateUserProfile = (data) => axiosContext.put('/user/profile', data)
const DeleteAccount = () => axiosContext.delete('/user/account')

// ==================== AI ENDPOINTS ====================
const GetAIMatchScore = (jobId) => axiosContext.get(`/ai/match-score/${jobId}`)
const GetBatchMatchScores = (jobIds) => axiosContext.post('/ai/match-scores', { jobIds })
const GetAISuggestions = () => axiosContext.get('/ai/suggestions')
const AnalyzeCV = (formData) => axiosContext.post('/ai/analyze-cv', formData, {
    headers: { 'Content-Type': 'multipart/form-data' }
})
const EnhanceCV = (cvData) => axiosContext.post('/ai/enhance-cv', cvData)
const GenerateCoverLetter = (data) => axiosContext.post('/ai/generate-cover-letter', data)
const GetCandidateRanking = (jobId, candidateIds) => axiosContext.post('/ai/rank-candidates', { jobId, candidateIds })
const GetSkillSuggestions = (profileId) => axiosContext.get(`/ai/skill-suggestions/${profileId}`)

// ==================== AI SCORE ENDPOINTS ====================
// Calls NestJS POST /ai-score/compute  → proxied to Python /profile-score
// Body: full candidate profile object (skills, bio, experiences, education, …)
const ComputeAiScore = (profileData) =>
    axiosContext.post('/ai-score/compute', profileData)

// GET /ai-score/latest  → last saved score for the authenticated candidate
const GetLatestAiScore = () =>
    axiosContext.get('/ai-score/latest')

// GET /ai-score/history  → last 20 score snapshots
const GetAiScoreHistory = () =>
    axiosContext.get('/ai-score/history')

// GET /ai-score/top  → top 10 candidates by score (admin)
const GetTopAiProfiles = () =>
    axiosContext.get('/ai-score/top')

// ==================== CHATBOT ENDPOINTS ====================
// POST /chatbot/chat  → FAQ + skills matching via free text
const ChatbotAsk = (user_question) =>
    axiosContext.post('/chatbot/chat', { user_question })

// POST /chatbot/match-skills  → direct skills string → matched jobs
const ChatbotMatchSkills = (skills) =>
    axiosContext.post('/chatbot/match-skills', { skills })

// POST /chatbot/match-cv  → multipart upload, field "cv_file"
const ChatbotMatchCv = (formData) =>
    axiosContext.post('/chatbot/match-cv', formData, {
        headers: { 'Content-Type': 'multipart/form-data' }
    })

// GET /chatbot/logs  → current user's chatbot conversation history
const GetChatbotLogs = () =>
    axiosContext.get('/chatbot/logs')

// GET /chatbot/logs/all  → all logs (admin)
const GetAllChatbotLogs = () =>
    axiosContext.get('/chatbot/logs/all')

// ==================== NOTIFICATION ENDPOINTS ====================
const GetNotifications = () => axiosContext.get('/notification/me')
const GetUnreadNotificationCount = () => axiosContext.get('/notification/unread-count')
const MarkNotificationRead = (id) => axiosContext.patch(`/notification/${id}/read`)
const MarkAllNotificationsRead = () => axiosContext.patch('/notification/read-all')
const DeleteNotification = (id) => axiosContext.delete(`/notification/${id}`)
const DeleteAllNotifications = () => axiosContext.delete('/notification/all')
const GetNotificationsByEntreprise = (id) => axiosContext.get(`/notification/entreprise/${id}`)
const GetNotificationsByCandidat = (id) => axiosContext.get(`/notification/candidat/${id}`)
const CreateNotification = (data) => axiosContext.post('/notification', data)

// ==================== MESSAGE ENDPOINTS ====================
const GetConversations = () => axiosContext.get('/messages/conversations')
const GetMessagesByConversation = (conversationId) => axiosContext.get(`/messages/by-conversation/${conversationId}`)
const GetMessages = (conversationId) => axiosContext.get(`/messages/conversation/${conversationId}`)
const SendMessage = (data) => axiosContext.post('/messages', data)
const MarkMessagesAsRead = (conversationId) => axiosContext.patch(`/messages/conversation/${conversationId}/read`)
const DeleteMessage = (messageId) => axiosContext.delete(`/messages/${messageId}`)
const GetUnreadMessageCount = () => axiosContext.get('/messages/unread/count')
const GetAvailableUsers = () => {
    const userRole = localStorage.getItem('userRole') || 'candidate'
    const endpoint = userRole === 'candidate' ? '/entreprises' : '/candidat'
    return axiosContext.get(endpoint)
}
const SearchUserByEmail = (email) => {
    return axiosContext.get(`/utilisateur/search?email=${encodeURIComponent(email)}`)
}

// ==================== DASHBOARD ENDPOINTS ====================
const GetDashboardStats = () => axiosContext.get('/dashboard/stats')
const GetRecentActivity = () => axiosContext.get('/dashboard/recent-activity')
const GetChartData = (type, period) => axiosContext.get(`/dashboard/chart-data?type=${type}&period=${period}`)

// ==================== ADMIN ENDPOINTS ====================
const GetAdminStats = () => axiosContext.get('/admin/stats')
const GetAllUsers = (filters = {}) => {
    const params = new URLSearchParams(filters).toString()
    return axiosContext.get(`/admin/users${params ? `?${params}` : ''}`)
}
const UpdateUser = (userId, data) => axiosContext.put(`/admin/users/${userId}`, data)
const DeleteUser = (userId) => axiosContext.delete(`/admin/users/${userId}`)
const GetAllJobsAdmin = (filters = {}) => {
    const params = new URLSearchParams(filters).toString()
    return axiosContext.get(`/admin/jobs${params ? `?${params}` : ''}`)
}
const DeleteJobAdmin = (jobId) => axiosContext.delete(`/admin/jobs/${jobId}`)
const GetReports = (type, startDate, endDate) => axiosContext.get(`/admin/reports?type=${type}&start=${startDate}&end=${endDate}`)
const GetActivityLogs = (filters = {}) => {
    const params = new URLSearchParams(filters).toString()
    return axiosContext.get(`/admin/activity-logs${params ? `?${params}` : ''}`)
}

// ==================== STATIC DATA ENDPOINTS ====================
const GetJobTypes = () => axiosContext.get('/static/job-types')
const GetContractTypes = () => axiosContext.get('/static/contract-types')
const GetSkillCategories = () => axiosContext.get('/static/skill-categories')
const GetCountries = () => axiosContext.get('/static/countries')
const GetCities = (country) => axiosContext.get(`/static/cities${country ? `?country=${country}` : ''}`)

// ==================== UPLOAD ENDPOINTS ====================
const UploadFile = (formData) => axiosContext.post('/upload/file', formData, {
    headers: { 'Content-Type': 'multipart/form-data' }
})
const UploadImage = (formData) => axiosContext.post('/upload/image', formData, {
    headers: { 'Content-Type': 'multipart/form-data' }
})
const DeleteFile = (filename) => axiosContext.delete(`/upload/${filename}`)

// ==================== UNIFIED COMPANY JOBS ENDPOINTS ====================
const GetAllCompanyJobs = (filters = {}) => {
    const params = new URLSearchParams(filters).toString()
    return axiosContext.get(`/company-jobs${params ? `?${params}` : ''}`)
}
const GetCompanyJobsByCompanyId = (companyId) => axiosContext.get(`/company-jobs/company/${companyId}`)
const GetCompanyJobByIdPublic = (id) => axiosContext.get(`/company-jobs/${id}`)
const CreateCompanyJob = (data) => axiosContext.post('/company-jobs', data)
const UpdateCompanyJobById = (id, data) => axiosContext.patch(`/company-jobs/${id}`, data)
const DeleteCompanyJobById = (id) => axiosContext.delete(`/company-jobs/${id}`)

// ==================== LEGACY JOB ENDPOINTS ====================
const GetCompanyJobsList = () => axiosContext.get('/company-jobs')
const GetCompanyJobByIdDetails = (id) => axiosContext.get(`/company-jobs/${id}`)
const UpdateCompanyJob = (id, data) => axiosContext.patch(`/company-jobs/${id}`, data)
const DeleteCompanyJob = (id) => axiosContext.delete(`/company-jobs/${id}`)
const GetJobsByCompanyIdLegacy = (companyId) => axiosContext.get(`/offreemploi/company/${companyId}`)

// ==================== BILLING & SUBSCRIPTION ENDPOINTS ====================
const GetPlans = () => axiosContext.get('/plans')
const GetCandidatePlans = () => axiosContext.get('/plans/candidate')
const GetCompanyPlans = () => axiosContext.get('/plans/company')
const GetPlanById = (id) => axiosContext.get(`/plans/${id}`)
const GetMySubscription = () => axiosContext.get('/subscriptions/me')
const GetSubscriptionHistory = () => axiosContext.get('/subscriptions/history')
const CancelSubscription = () => axiosContext.post('/subscriptions/cancel')
const CreateCheckoutSession = (data) => axiosContext.post('/subscriptions/checkout', data)
const CreatePortalSession = () => axiosContext.post('/subscriptions/portal')
const GetInvoices = () => axiosContext.get('/subscriptions/invoices')
const GetPaymentMethods = () => axiosContext.get('/subscriptions/payment-methods')
const CancelCurrentSubscription = () => axiosContext.post('/subscriptions/cancel-current')

// jobAPI convenience object
const jobAPI = {
    getAll: GetAllJobs,
    getById: GetJobDetails,
    search: SearchJobs,
    apply: ApplyToJob,
    getApplications: GetUserJobApplications,
    save: SaveJob,
    unsave: UnsaveJob,
    getSaved: GetSavedJobs,
    checkSaved: CheckJobSaved,
}

export default {
    // Auth
    Login,
    Register,
    ForgetLogin,
    Reset,
    updatePassword,
    logout,
    refreshToken,
    verifyEmail,

    // Profile
    GetMyProfile,
    UpdateProfile,
    GetProfileById,

    // Candidate
    RegisterCandidate,
    GetCandidateProfile,
    UpdateCandidateProfile,
    UploadCV,
    GetCV,
    DeleteCV,
    AddSkill,
    RemoveSkill,
    GetSkills,
    AddExperience,
    UpdateExperience,
    DeleteExperience,
    GetExperiences,
    AddEducation,
    UpdateEducation,
    DeleteEducation,
    GetEducations,
    GetCandidateStats,
    GetCandidateJobApplications,
    WithdrawApplication,

    // Candidate Dashboard
    GetCandidatStats,
    GetCandidatApplications,
    GetCandidatRecommendations,
    GetCandidatInsights,
    GetCandidatSavedJobs,
    GetCandidatRecentlyViewed,
    GetCandidatProfileCompletion,

    // Recommendations
    GetRecommendations,
    MarkRecommendationAsViewed,
    MarkRecommendationAsApplied,
    CreateRecommendation,

    // Recently Viewed
    AddToRecentlyViewed,
    RemoveFromRecentlyViewed,
    ClearAllRecentlyViewed,

    // Company
    RegisterCompany,
    GetCompanyProfile,
    UpdateCompanyProfile,
    UploadCompanyLogo,
    PostJob,
    GetCompanyJobs,
    GetCompanyJobById,
    UpdateJob,
    DeleteJob,
    GetCompanyCandidates,
    GetCandidateById,
    UpdateCandidateStatus,
    GetCompanyJobApplications,
    GetCompanyStats,

    // Company Interviews
    GetCompanyInterviews,
    GetUpcomingInterviews,
    GetInterviewStats,
    GetInterviewById,
    CreateInterview,
    UpdateInterview,
    UpdateInterviewStatus,
    RescheduleInterview,
    DeleteInterview,

    // Company Analytics
    GetCompanyAnalyticsStats,
    GetCompanyChartData,
    GetCompanyAnalytics,
    CreateAnalytic,
    GetAnalyticById,
    UpdateAnalytic,
    DeleteAnalytic,

    // Company Dashboard
    GetCompanyDashboardStats,
    GetCompanyDashboardJobs,
    GetCompanyDashboardCandidates,
    GetCompanyDashboardInsight,
    IncrementJobView,

    // Companies (Public)
    GetCompanies,
    GetFeaturedCompanies,
    GetCompanyById,
    SearchCompanies,
    GetCompaniesByIndustry,

    // Jobs
    GetAllJobs,
    GetFeaturedJobs,
    GetJobDetails,
    SearchJobs,
    GetJobsByCategory,
    GetJobsByLocation,
    GetJobsByCompany,
    GetRecommendedJobs,
    ApplyToJob,
    GetUserJobApplications,

    // Saved Jobs
    SaveJob,
    UnsaveJob,
    GetSavedJobs,
    CheckJobSaved,

    // Smart Search
    SmartSearchJobs,

    // Jobs By Location
    GetCitiesWithJobs,
    GetJobsByCity,
    GetAllJobsByLocation,

    // Settings
    GetSettings,
    UpdateSettings,

    // Interviews (Legacy)
    GetEntretien,
    GetInterviewById: GetInterviewByIdLegacy,
    ScheduleInterview: ScheduleInterviewLegacy,
    UpdateInterviewStatus: UpdateInterviewStatusLegacy,
    CancelInterview: CancelInterviewLegacy,
    GetInterviewsByCandidate,
    GetInterviewsByCompany,

    // User
    GetUserProfile,
    UpdateUserProfile,
    DeleteAccount,

    // AI (existing)
    GetAIMatchScore,
    GetBatchMatchScores,
    GetAISuggestions,
    AnalyzeCV,
    EnhanceCV,
    GenerateCoverLetter,
    GetCandidateRanking,
    GetSkillSuggestions,

    // AI Score (new — NestJS → Python)
    ComputeAiScore,
    GetLatestAiScore,
    GetAiScoreHistory,
    GetTopAiProfiles,

    // Chatbot (new — NestJS → Python)
    ChatbotAsk,
    ChatbotMatchSkills,
    ChatbotMatchCv,
    GetChatbotLogs,
    GetAllChatbotLogs,

    // Notifications
    GetNotifications,
    GetUnreadNotificationCount,
    MarkNotificationRead,
    MarkAllNotificationsRead,
    DeleteNotification,
    DeleteAllNotifications,
    GetNotificationsByEntreprise,
    GetNotificationsByCandidat,
    CreateNotification,

    // Messages
    GetConversations,
    GetMessagesByConversation,
    GetMessages,
    SendMessage,
    MarkMessagesAsRead,
    DeleteMessage,
    GetUnreadMessageCount,
    GetAvailableUsers,
    SearchUserByEmail,

    // Dashboard
    GetDashboardStats,
    GetRecentActivity,
    GetChartData,

    // Admin
    GetAdminStats,
    GetAllUsers,
    UpdateUser,
    DeleteUser,
    GetAllJobsAdmin,
    DeleteJobAdmin,
    GetReports,
    GetActivityLogs,

    // Static
    GetIndustries,
    GetJobTypes,
    GetContractTypes,
    GetSkillCategories,
    GetCountries,
    GetCities,

    // Upload
    UploadFile,
    UploadImage,
    DeleteFile,

    // Unified Company Jobs
    GetAllCompanyJobs,
    GetCompanyJobsByCompanyId,
    GetCompanyJobByIdPublic,
    CreateCompanyJob,
    UpdateCompanyJobById,
    DeleteCompanyJobById,

    // Legacy
    GetCompanyJobsList,
    GetCompanyJobByIdDetails,
    UpdateCompanyJob,
    DeleteCompanyJob,
    GetJobsByCompanyIdLegacy,

    // Billing & Subscription
    GetPlans,
    GetCandidatePlans,
    GetCompanyPlans,
    GetPlanById,
    GetMySubscription,
    GetSubscriptionHistory,
    CancelSubscription,
    CreateCheckoutSession,
    CreatePortalSession,
    GetInvoices,
    GetPaymentMethods,
    CancelCurrentSubscription,

    // Job API Object
    jobAPI,
}