// src/App.jsx - FINAL CORRECTED VERSION WITH JOB DETAIL ROUTE
import { BrowserRouter, Routes, Route, useLocation } from "react-router-dom";
import { Toaster } from "sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { AuthProvider } from "@/context/AuthContext";
import { NotificationProvider } from "@/context/NotificationContext";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import CandidateLayout from "@/components/CandidateLayout";
import CompanyLayout from "@/components/CompanyLayout";
import ProtectedRoute from "@/components/ProtectedRoute";

// Public Pages
import LandingPage from "@/pages/LandingPage";
import JobsPage from "@/pages/JobsPage";
import JobsByCityPage from "@/pages/JobsByCityPage";
import AboutPage from "@/pages/AboutPage";
import ContactPage from "@/pages/ContactPage";
import SignupChoice from "@/pages/SignupChoice";
import LoginPage from "@/pages/LoginPage";
import SignupPage from "@/pages/SignupPage";
import ResetPage from "@/pages/ResetPage";
import ForgotPasswordPage from "@/pages/ForgotPasswordPage";
import CVGeneratorPage from "@/pages/CVGeneratorPage";
import CompaniesPage from "@/pages/CompaniesPage";
import CompanyDetailPage from "@/pages/CompanyDetailPage";
import JobDetailPage from "@/pages/JobDetailPage";
import AIAssistantPage from "@/pages/AIAssistantPage";

// Candidate Pages
import CandidateDashboard from "@/pages/candidate/CandidateDashboard";
import CandidateMessagesPage from "@/pages/candidate/CandidateMessagesPage";
import MyCVPage from "@/pages/candidate/MyCVPage";
import ApplicationsPage from "@/pages/ApplicationsPage";
import SavedJobsPage from "@/pages/candidate/SavedJobsPage";
import RecommendationsPage from "@/pages/candidate/RecommendationsPage";
import RecentlyViewedPage from "@/pages/candidate/RecentlyViewedPage";

// Company Pages
import CompanyDashboard from "@/pages/company/CompanyDashboard";
import CompanyMessagesPage from "@/pages/company/CompanyMessagesPage";
import PostJobPage from "@/pages/PostJobPage";
import MyJobsPage from "@/pages/company/MyJobsPage";
import CandidatesPage from "./pages/company/CandidatesPage";
import CompanyInterviewsPage from "@/pages/company/CompanyInterviewsPage";
import CompanyAnalyticsPage from "@/pages/company/CompanyAnalyticsPage";
import CompanySettingsPage from "@/pages/company/CompanySettingsPage";

// Shared Pages
import ProfilePage from "@/pages/shared/ProfilePage";
import SettingsPage from "@/pages/shared/SettingsPage";
import MessagesPage from "@/pages/MessagesPage";

import NotFound from "@/pages/NotFound";

const AppContent = () => {
  const location = useLocation();
  
  const noFooterRoutes = [
    "/candidate", "/company", "/profile", "/settings", "/cv-generator", "/ai-assistant"
  ];
  
  const shouldShowFooter = !noFooterRoutes.some(route => 
    location.pathname === route || location.pathname.startsWith(`${route}/`)
  );

  return (
    <div className="min-h-screen bg-background flex flex-col">
      <Navbar />
      <main className="flex-1">
        <Routes>
          {/* Public Routes */}
          <Route path="/" element={<LandingPage />} />
          <Route path="/jobs" element={<JobsPage />} />
          <Route path="/jobs/:id" element={<JobDetailPage />} /> {/* ✅ ADD THIS ROUTE */}
          <Route path="/jobs-by-city" element={<JobsByCityPage />} />
          <Route path="/about" element={<AboutPage />} />
          <Route path="/contact" element={<ContactPage />} />
          <Route path="/signup" element={<SignupChoice />} />
          <Route path="/login" element={<LoginPage />} />
          <Route path="/register" element={<SignupPage />} />
          <Route path="/cv-generator" element={<CVGeneratorPage />} />
          <Route path="/companies" element={<CompaniesPage />} />
          <Route path="/companies/:id" element={<CompanyDetailPage />} />
          <Route path="/reset/:token" element={<ResetPage />} />
          <Route path="/auth/reset/:token" element={<ResetPage />} />
          <Route path="/forgot-password" element={<ForgotPasswordPage />} />
          <Route path="/ai-assistant" element={<AIAssistantPage />} />

          {/* Candidate Routes */}
          <Route path="/candidate" element={<ProtectedRoute allowedRoles={["candidate"]}><CandidateLayout /></ProtectedRoute>}>
            <Route index element={<CandidateDashboard />} />
            <Route path="dashboard" element={<CandidateDashboard />} />
            <Route path="cv" element={<MyCVPage />} />
            <Route path="applications" element={<ApplicationsPage />} />
            <Route path="messages" element={<CandidateMessagesPage />} />
            <Route path="saved-jobs" element={<SavedJobsPage />} />
            <Route path="recommendations" element={<RecommendationsPage />} />
            <Route path="recent" element={<RecentlyViewedPage />} />
          </Route>
          
          {/* Shared Routes */}
          <Route path="/profile" element={<ProtectedRoute><ProfilePage /></ProtectedRoute>} />
          <Route path="/settings" element={<ProtectedRoute><SettingsPage /></ProtectedRoute>} />

          {/* Company Routes */}
          <Route path="/company" element={<ProtectedRoute allowedRoles={["company"]}><CompanyLayout /></ProtectedRoute>}>
            <Route index element={<CompanyDashboard />} />
            <Route path="dashboard" element={<CompanyDashboard />} />
            <Route path="post-job" element={<PostJobPage />} />
            <Route path="jobs" element={<MyJobsPage />} />
            <Route path="candidates" element={<CandidatesPage />} />
            <Route path="messages" element={<CompanyMessagesPage />} />
            <Route path="interviews" element={<CompanyInterviewsPage />} />
            <Route path="analytics" element={<CompanyAnalyticsPage />} />
            <Route path="settings" element={<CompanySettingsPage />} />
          </Route>

          <Route path="*" element={<NotFound />} />
        </Routes>
      </main>
      {shouldShowFooter && <Footer />}
      <Toaster position="top-right" richColors />
    </div>
  );
};

function App() {
  return (
    <TooltipProvider>
      <AuthProvider>
        <NotificationProvider>
          <BrowserRouter>
            <AppContent />
          </BrowserRouter>
        </NotificationProvider>
      </AuthProvider>
    </TooltipProvider>
  );
}

export default App;