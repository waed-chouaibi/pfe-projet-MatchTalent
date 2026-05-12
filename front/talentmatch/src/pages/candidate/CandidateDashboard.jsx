// src/components/CandidateDashboard.jsx
import { useState, useEffect, useCallback } from "react";
import { Link, useNavigate } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import AIMatchingCard from "@/components/AIMatchingCard";
import ApplyJobModal from "@/components/ApplyJobModal";
import {
  Star,
  MapPin,
  Clock,
  ChevronRight,
  Sparkles,
  Eye,
  Brain,
  Zap,
  Briefcase,
  Heart,
  Loader2,
  AlertCircle,
} from "lucide-react";
import { toast } from "sonner";
import { useAuth } from "@/context/AuthContext";
import {
  getDashboardStats,
  getDashboardApplications,
  getDashboardRecommendations,
  getDashboardSavedJobs,
  getDashboardRecentlyViewed,
  getDashboardProfileCompletion,
  getDashboardInsights,
  applyToJob,
  saveJob,
  unsaveJob,
} from "@/services/dashboardService";
import api from "@/services/api";

// Loading Skeleton Component
const DashboardSkeleton = () => (
  <div className="space-y-6 animate-pulse">
    <div className="bg-gradient-to-r from-primary/20 to-secondary/20 rounded-2xl p-6 h-32" />
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
      {[1, 2, 3].map((i) => (
        <div key={i} className="bg-card rounded-2xl border border-border p-5 h-32" />
      ))}
    </div>
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
      {[1, 2, 3].map((i) => (
        <div key={i} className="bg-card rounded-xl border border-border p-5 h-64" />
      ))}
    </div>
  </div>
);

// Error State Component
const ErrorState = ({ message, onRetry }) => (
  <div className="flex flex-col items-center justify-center py-12 text-center">
    <AlertCircle className="w-12 h-12 text-destructive mb-4" />
    <h3 className="text-lg font-semibold mb-2">Failed to Load Dashboard</h3>
    <p className="text-muted-foreground mb-4">{message}</p>
    <Button onClick={onRetry} variant="outline">
      Try Again
    </Button>
  </div>
);

const CandidateDashboard = () => {
  const { user, isAuthenticated } = useAuth();
  const navigate = useNavigate();
  
  // State for dashboard data
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [isVisible, setIsVisible] = useState(false);
  
  // Dashboard data states
  const [stats, setStats] = useState(null);
  const [applications, setApplications] = useState([]);
  const [recommendations, setRecommendations] = useState([]);
  const [savedJobs, setSavedJobs] = useState([]);
  const [recentlyViewed, setRecentlyViewed] = useState([]);
  const [profileCompletion, setProfileCompletion] = useState(0);
  const [insights, setInsights] = useState([]);
  
  // UI states
  const [showAIDetails, setShowAIDetails] = useState(null);
  const [selectedJob, setSelectedJob] = useState(null);
  const [isApplyModalOpen, setIsApplyModalOpen] = useState(false);
  const [savingJobId, setSavingJobId] = useState(null);

  // Animation on mount
  useEffect(() => {
    setIsVisible(true);
  }, []);

  // Fetch all dashboard data
  const fetchDashboardData = useCallback(async () => {
    if (!user && !isAuthenticated) {
      navigate("/login");
      return;
    }
    
    setLoading(true);
    setError(null);
    
    try {
      // Use Promise.allSettled to prevent one failure from breaking everything
      const results = await Promise.allSettled([
        getDashboardStats(),
        getDashboardApplications(),
        getDashboardRecommendations(),
        getDashboardSavedJobs(),
        getDashboardRecentlyViewed(),
        getDashboardProfileCompletion(),
        getDashboardInsights(),
      ]);

      // Handle stats (index 0)
      if (results[0].status === "fulfilled" && results[0].value?.data?.success) {
        setStats(results[0].value.data.data);
      } else if (results[0].status === "fulfilled" && results[0].value?.data) {
        setStats(results[0].value.data);
      } else {
        console.warn("Stats fetch failed");
        setStats(null);
      }

      // Handle applications (index 1)
      if (results[1].status === "fulfilled" && results[1].value?.data?.success) {
        setApplications(results[1].value.data.data);
      } else if (results[1].status === "fulfilled" && results[1].value?.data) {
        setApplications(Array.isArray(results[1].value.data) ? results[1].value.data : []);
      } else {
        setApplications([]);
      }

      // Handle recommendations (index 2)
      if (results[2].status === "fulfilled" && results[2].value?.data?.success) {
        setRecommendations(results[2].value.data.data);
      } else if (results[2].status === "fulfilled" && results[2].value?.data) {
        setRecommendations(Array.isArray(results[2].value.data) ? results[2].value.data : []);
      } else {
        setRecommendations([]);
      }

      // Handle saved jobs (index 3)
      if (results[3].status === "fulfilled" && results[3].value?.data?.success) {
        setSavedJobs(results[3].value.data.data);
      } else if (results[3].status === "fulfilled" && results[3].value?.data) {
        setSavedJobs(Array.isArray(results[3].value.data) ? results[3].value.data : []);
      } else {
        setSavedJobs([]);
      }

      // Handle recently viewed (index 4)
      if (results[4].status === "fulfilled" && results[4].value?.data?.success) {
        setRecentlyViewed(results[4].value.data.data);
      } else if (results[4].status === "fulfilled" && results[4].value?.data) {
        setRecentlyViewed(Array.isArray(results[4].value.data) ? results[4].value.data : []);
      } else {
        setRecentlyViewed([]);
      }

      // Handle profile completion (index 5)
      if (results[5].status === "fulfilled" && results[5].value?.data?.success) {
        const completionData = results[5].value.data.data;
        setProfileCompletion(completionData?.percentage || 0);
      } else if (results[5].status === "fulfilled" && results[5].value?.data) {
        setProfileCompletion(results[5].value.data.percentage || 0);
      } else {
        setProfileCompletion(0);
      }

      // Handle insights (index 6)
      if (results[6].status === "fulfilled" && results[6].value?.data?.success) {
        setInsights(results[6].value.data.data);
      } else if (results[6].status === "fulfilled" && results[6].value?.data) {
        setInsights(Array.isArray(results[6].value.data) ? results[6].value.data : []);
      } else {
        setInsights([]);
      }

    } catch (err) {
      console.error("Dashboard fetch error:", err);
      setError(err.response?.data?.message || "Failed to load dashboard data");
    } finally {
      setLoading(false);
    }
  }, [user, isAuthenticated, navigate]);

  // Check auth and fetch data
  useEffect(() => {
    if (!user && !isAuthenticated) {
      navigate("/login");
      return;
    }
    
    fetchDashboardData();
  }, [user, isAuthenticated, navigate, fetchDashboardData]);

  // Handle job application
  const handleApplyClick = (job) => {
    if (!user) {
      toast.error("Please login to apply for this job", {
        action: {
          label: "Login",
          onClick: () => navigate("/login"),
        },
      });
      return;
    }
    setSelectedJob(job);
    setIsApplyModalOpen(true);
  };

  const handleApplySubmit = async () => {
    if (!selectedJob) return;
    
    try {
      const response = await applyToJob(selectedJob.id);
      
      if (response.data?.success || response.status === 201 || response.status === 200) {
        toast.success(`Successfully applied to ${selectedJob.title}!`);
        setIsApplyModalOpen(false);
        setSelectedJob(null);
        // Refresh dashboard data
        await fetchDashboardData();
      } else {
        throw new Error(response.data?.message || "Application failed");
      }
    } catch (err) {
      console.error("Apply error:", err);
      toast.error(err.response?.data?.message || "Failed to submit application. Please try again.");
    }
  };

  // Handle save/unsave job
  const toggleSaveJob = async (jobId, jobTitle) => {
    if (!user) {
      toast.error("Please login to save jobs", {
        action: {
          label: "Login",
          onClick: () => navigate("/login"),
        },
      });
      return;
    }

    setSavingJobId(jobId);
    
    try {
      const isSaved = savedJobs.some(job => job.jobId === jobId || job.id === jobId);
      
      if (isSaved) {
        await unsaveJob(jobId);
        setSavedJobs(prev => prev.filter(job => job.jobId !== jobId && job.id !== jobId));
        toast.success("Job removed from saved");
      } else {
        await saveJob(jobId);
        setSavedJobs(prev => [...prev, { jobId, title: jobTitle, id: jobId }]);
        toast.success(`${jobTitle} saved successfully`);
      }
    } catch (err) {
      console.error("Save job error:", err);
      toast.error(err.response?.data?.message || "Failed to save job");
    } finally {
      setSavingJobId(null);
    }
  };

  // Check if job is saved
  const isJobSaved = (jobId) => {
    return savedJobs.some(job => job.jobId === jobId || job.id === jobId);
  };

  // Calculate overall match score from recommendations
  const overallMatchScore = recommendations.length > 0
    ? Math.round(recommendations.reduce((sum, job) => sum + (job.matchScore || 0), 0) / recommendations.length)
    : 0;

  // Loading state
  if (loading) {
    return <DashboardSkeleton />;
  }

  // Error state
  if (error && !stats && recommendations.length === 0) {
    return <ErrorState message={error} onRetry={fetchDashboardData} />;
  }

  // No user - redirect handled by useEffect
  if (!user) {
    return null;
  }

  return (
    <div className="space-y-6">
      {/* Profile Summary Card with AI Score */}
      <div
        className="bg-gradient-to-r from-primary to-secondary rounded-2xl p-6 text-white"
        style={{
          opacity: isVisible ? 1 : 0,
          transform: isVisible ? "translateY(0)" : "translateY(20px)",
          transition: "opacity 0.5s ease-out, transform 0.5s ease-out",
        }}
      >
        <div className="flex items-center justify-between flex-wrap gap-4">
          <div>
            <h1 className="text-2xl font-bold mb-1">
              Welcome back, {user?.prenom || user?.nom || user?.email?.split("@")[0]}! 👋
            </h1>
            <p className="text-white/80">Your profile is {profileCompletion}% complete</p>
          </div>
          <div className="text-center">
            <div className="flex items-center gap-2">
              <Brain className="w-6 h-6" />
              <div className="text-3xl font-bold">{overallMatchScore}%</div>
            </div>
            <p className="text-sm text-white/80">AI Match Score</p>
          </div>
        </div>
        <Progress value={profileCompletion} className="mt-4 h-2 bg-white/20" />
      </div>

      {/* Stats Cards - Using Real Backend Data */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
        {[
          { 
            label: "Applications", 
            value: stats?.totalApplications || 0, 
            change: stats?.pendingApplications ? `${stats.pendingApplications} pending` : "This month", 
            icon: Briefcase 
          },
          { 
            label: "Interviews", 
            value: stats?.interviewsScheduled || 0, 
            change: stats?.interviewsScheduled > 0 ? `${stats.interviewsScheduled} scheduled` : "Next 30 days", 
            icon: Star 
          },
          { 
            label: "Profile Views", 
            value: stats?.profileViews || 0, 
            change: stats?.averageMatchScore ? `${stats.averageMatchScore}% match` : "This week", 
            icon: Eye 
          },
          { 
            label: "Avg Match Score", 
            value: `${stats?.averageMatchScore || 0}%`, 
            change: "Based on your skills", 
            icon: Brain 
          },
        ].map((stat, i) => (
          <div
            key={i}
            className="bg-card rounded-2xl border border-border p-5 hover:shadow-elevated transition-all"
            style={{
              opacity: isVisible ? 1 : 0,
              transform: isVisible ? "translateY(0)" : "translateY(20px)",
              transition: `opacity 0.5s ease-out, transform 0.5s ease-out`,
              transitionDelay: `${i * 0.1}s`,
            }}
          >
            <div className="flex items-center justify-between mb-3">
              <div className="w-10 h-10 rounded-xl bg-primary/10 flex items-center justify-center">
                <stat.icon className="w-5 h-5 text-primary" />
              </div>
              <span className="text-sm text-accent font-medium">{stat.change}</span>
            </div>
            <p className="text-2xl font-bold">{stat.value}</p>
            <p className="text-sm text-muted-foreground mt-1">{stat.label}</p>
          </div>
        ))}
      </div>

      {/* AI Insights Section */}
      {insights.length > 0 && (
        <div
          className="space-y-3"
          style={{
            opacity: isVisible ? 1 : 0,
            transition: "opacity 0.5s ease-out",
            transitionDelay: "0.15s",
          }}
        >
          <h2 className="text-lg font-semibold flex items-center gap-2">
            <Sparkles className="w-5 h-5 text-primary" />
            AI Insights
          </h2>
          {insights.map((insight, idx) => (
            <div
              key={idx}
              className={`rounded-2xl p-4 border ${
                insight.type === "success" 
                  ? "bg-green-50 dark:bg-green-950/20 border-green-200 dark:border-green-800"
                  : insight.type === "opportunity"
                  ? "bg-blue-50 dark:bg-blue-950/20 border-blue-200 dark:border-blue-800"
                  : insight.type === "recommendation"
                  ? "bg-yellow-50 dark:bg-yellow-950/20 border-yellow-200 dark:border-yellow-800"
                  : "bg-gray-50 dark:bg-gray-900/20 border-gray-200 dark:border-gray-700"
              }`}
            >
              <div className="flex items-start gap-3">
                <Sparkles className={`w-5 h-5 mt-0.5 flex-shrink-0 ${
                  insight.type === "success" 
                    ? "text-green-600 dark:text-green-400"
                    : insight.type === "opportunity"
                    ? "text-blue-600 dark:text-blue-400"
                    : insight.type === "recommendation"
                    ? "text-yellow-600 dark:text-yellow-400"
                    : "text-gray-600 dark:text-gray-400"
                }`} />
                <div className="flex-1">
                  <p className="font-medium">{insight.title}</p>
                  <p className="text-sm text-muted-foreground">{insight.description}</p>
                </div>
                {insight.type === "recommendation" && (
                  <Button size="sm" variant="outline" className="flex-shrink-0" asChild>
                    <Link to="/profile">Update Profile</Link>
                  </Button>
                )}
                {insight.type === "opportunity" && recommendations[0] && (
                  <Button 
                    size="sm" 
                    className="flex-shrink-0 bg-gradient-primary"
                    onClick={() => handleApplyClick(recommendations[0])}
                  >
                    Apply Now
                  </Button>
                )}
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Recommended Jobs with AI Matching - Using Real Backend Data */}
      <div>
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-lg font-semibold flex items-center gap-2">
            <Zap className="w-5 h-5 text-primary" />
            AI-Powered Recommendations
          </h2>
          <Button variant="ghost" size="sm" className="text-primary" asChild>
            <Link to="/jobs">
              View all
              <ChevronRight className="w-4 h-4 ml-1" />
            </Link>
          </Button>
        </div>
        
        {recommendations.length === 0 ? (
          <div className="text-center py-12 bg-gray-50 dark:bg-gray-900/20 rounded-xl">
            <Brain className="w-12 h-12 text-muted-foreground mx-auto mb-3" />
            <h3 className="font-medium mb-1">No recommendations yet</h3>
            <p className="text-sm text-muted-foreground">
              Complete your profile to get personalized job recommendations
            </p>
            <Button asChild className="mt-4">
              <Link to="/profile">Complete Profile</Link>
            </Button>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
            {recommendations.map((job, i) => (
              <div
                key={job.id}
                className="bg-card rounded-xl border border-border p-5 hover:shadow-elevated transition-all group"
                style={{
                  opacity: isVisible ? 1 : 0,
                  transform: isVisible ? "translateY(0)" : "translateY(20px)",
                  transition: `opacity 0.5s ease-out, transform 0.5s ease-out`,
                  transitionDelay: `${i * 0.1}s`,
                }}
              >
                <div className="flex items-start justify-between mb-3">
                  <div>
                    <h3 className="font-semibold text-base group-hover:text-primary transition-colors">
                      {job.title}
                    </h3>
                    <p className="text-sm text-muted-foreground">{job.company}</p>
                  </div>
                  <div className="text-center">
                    <div className="text-xl font-bold text-accent">{job.matchScore}%</div>
                    <p className="text-xs text-muted-foreground">match</p>
                  </div>
                </div>
                <div className="flex items-center gap-2 text-sm text-muted-foreground mb-3">
                  <MapPin className="w-3.5 h-3.5" />
                  {job.location || "Location not specified"}
                  <span className="mx-1">•</span>
                  <Clock className="w-3.5 h-3.5" />
                  {job.type || "Full-time"}
                </div>
                <p className="text-sm font-medium mb-4">{job.salary || "Salary not specified"}</p>
                
                {/* Match tags */}
                {job.tags && job.tags.length > 0 && (
                  <div className="flex flex-wrap gap-1 mb-3">
                    {job.tags.slice(0, 3).map((tag, idx) => (
                      <Badge key={idx} variant="secondary" className="text-xs">
                        {tag}
                      </Badge>
                    ))}
                  </div>
                )}
                
                <div className="flex gap-2">
                  <Button
                    size="sm"
                    className="flex-1 bg-gradient-primary"
                    onClick={() => handleApplyClick(job)}
                  >
                    Apply Now
                  </Button>
                  <Button
                    size="sm"
                    variant="outline"
                    onClick={() => toggleSaveJob(job.id, job.title)}
                    disabled={savingJobId === job.id}
                  >
                    {savingJobId === job.id ? (
                      <Loader2 className="w-4 h-4 animate-spin" />
                    ) : (
                      <Heart
                        className={`w-4 h-4 ${
                          isJobSaved(job.id) ? "fill-red-500 text-red-500" : ""
                        }`}
                      />
                    )}
                  </Button>
                  <Button
                    size="sm"
                    variant="ghost"
                    onClick={() => setShowAIDetails(showAIDetails === job.id ? null : job.id)}
                  >
                    <Brain className="w-4 h-4" />
                  </Button>
                </div>

                {/* AI Matching Details */}
                {showAIDetails === job.id && (
                  <div className="mt-4 pt-4 border-t border-border">
                    <AIMatchingCard
                      score={job.matchScore}
                      details={[
                        { label: "Skills Match", score: Math.max(0, (job.matchScore || 75) - 5) },
                        { label: "Experience", score: Math.max(0, (job.matchScore || 75) - 3) },
                        { label: "Location", score: Math.max(0, (job.matchScore || 75) - 2) },
                      ]}
                      jobTitle={job.title}
                    />
                    {job.reason && (
                      <p className="text-xs text-muted-foreground mt-2">
                        💡 {job.reason}
                      </p>
                    )}
                  </div>
                )}
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Apply Job Modal */}
      {selectedJob && (
        <ApplyJobModal
          isOpen={isApplyModalOpen}
          onClose={() => {
            setIsApplyModalOpen(false);
            setSelectedJob(null);
          }}
          jobTitle={selectedJob.title}
          companyName={selectedJob.company}
          onApply={handleApplySubmit}
        />
      )}
    </div>
  );
};

export default CandidateDashboard;