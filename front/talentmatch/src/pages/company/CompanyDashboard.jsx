// src/pages/CompanyDashboard.jsx
import { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import AIMatchingCard from "@/components/AIMatchingCard";
import api from "@/services/api";
import {
  Briefcase,
  Users,
  Eye,
  Star,
  Plus,
  ChevronRight,
  Brain,
  Zap,
  Calendar,
  TrendingUp,
  Loader2,
} from "lucide-react";
import { toast } from "sonner";
import { useAuth } from "@/context/AuthContext";
import { mapJobsToFrontend } from "@/utils/jobMapper";

const CompanyDashboard = () => {
  const { user } = useAuth();
  const [isVisible, setIsVisible] = useState(false);
  const [selectedCandidate, setSelectedCandidate] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  
  const [stats, setStats] = useState({
    activeJobs: 0,
    totalApplicants: 0,
    profileViews: 0,
    avgMatchScore: 0,
  });
  const [postedJobs, setPostedJobs] = useState([]);
  const [topCandidates, setTopCandidates] = useState([]);
  const [aiInsight, setAiInsight] = useState("");

  useEffect(() => {
    setIsVisible(true);
    if (user?.id) {
      fetchDashboardData();
    } else {
      setLoading(false);
    }
  }, [user]);

  const fetchDashboardData = async () => {
    setLoading(true);
    setError(null);
    
    try {
      const companyId = user?.id;
      
      if (!companyId) {
        setError("Company information not found");
        setLoading(false);
        return;
      }

      console.log("Fetching dashboard data for company ID:", companyId);

      // Use the unified endpoint for company jobs
      const jobsResponse = await api.GetCompanyJobsByCompanyId(companyId);
      
      // Handle the response
      let jobs = [];
      if (jobsResponse?.data?.success) {
        jobs = jobsResponse.data.data || [];
      } else if (jobsResponse?.data && Array.isArray(jobsResponse.data)) {
        jobs = jobsResponse.data;
      } else if (Array.isArray(jobsResponse?.data?.data)) {
        jobs = jobsResponse.data.data;
      }
      
      const mappedJobs = mapJobsToFrontend(jobs);
      setPostedJobs(mappedJobs);
      
      // Calculate stats from jobs
      const activeJobsCount = mappedJobs.filter(job => job.etat !== 'closed').length;
      const totalViews = mappedJobs.reduce((sum, job) => sum + (job.views || 0), 0);
      const avgMatch = mappedJobs.length > 0 
        ? Math.round(mappedJobs.reduce((sum, job) => sum + (job.matchScore || 75), 0) / mappedJobs.length)
        : 75;
      
      setStats({
        activeJobs: activeJobsCount,
        totalApplicants: mappedJobs.reduce((sum, job) => sum + (job.nombreCandidatures || 0), 0),
        profileViews: totalViews,
        avgMatchScore: avgMatch,
      });
      
      // Mock candidates for demo
      setTopCandidates([
        {
          id: 1,
          name: "Sarah Johnson",
          avatar: "S",
          position: "Senior Frontend Developer",
          matchScore: 94,
          skills: ["React", "TypeScript", "Tailwind"],
          matchDetails: [
            { label: "Skills Match", score: 95 },
            { label: "Experience", score: 92 },
            { label: "Location", score: 96 },
          ]
        },
        {
          id: 2,
          name: "Michael Chen",
          avatar: "M",
          position: "Full Stack Engineer",
          matchScore: 88,
          skills: ["Node.js", "React", "PostgreSQL"],
          matchDetails: [
            { label: "Skills Match", score: 90 },
            { label: "Experience", score: 85 },
            { label: "Location", score: 89 },
          ]
        }
      ]);
      
      setAiInsight("Your job postings are getting 40% more views this month. Consider adding skill tests to attract better candidates.");
      
    } catch (err) {
      console.error("Error fetching dashboard data:", err);
      setError(err.response?.data?.message || "Failed to load dashboard data");
      toast.error("Failed to load dashboard data");
    } finally {
      setLoading(false);
    }
  };

  const handleJobView = async (jobId) => {
    try {
      await api.IncrementJobView(jobId);
      await fetchDashboardData();
    } catch (err) {
      console.error("Error updating job view:", err);
    }
  };

  const handleContactCandidate = (candidate) => {
    toast.info(`Contact ${candidate.name} at ${candidate.email || 'candidate@example.com'}`);
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[400px]">
        <div className="text-center">
          <Loader2 className="w-8 h-8 animate-spin text-primary mx-auto mb-4" />
          <p className="text-muted-foreground">Loading dashboard...</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="bg-red-50 border border-red-200 rounded-lg p-6 text-center">
        <p className="text-red-600 mb-4">{error}</p>
        <Button onClick={fetchDashboardData} variant="outline">
          Try Again
        </Button>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold">Dashboard</h1>
          <p className="text-muted-foreground mt-1">Welcome back, {user?.nom || user?.email}!</p>
        </div>
        <div className="flex items-center gap-3">
          <div className="bg-primary/10 rounded-xl px-4 py-2 text-center">
            <div className="flex items-center gap-2">
              <Brain className="w-4 h-4 text-primary" />
              <span className="text-sm font-medium">AI Match Rate</span>
            </div>
            <p className="text-xl font-bold text-primary">{stats.avgMatchScore}%</p>
          </div>
          <Button className="bg-gradient-to-r from-blue-500 to-purple-600 text-white" asChild>
            <Link to="/company/post-job">
              <Plus className="w-4 h-4 mr-2" />
              Post New Job
            </Link>
          </Button>
        </div>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
        <div className="bg-card rounded-2xl border border-border p-5 hover:shadow-lg transition-all">
          <div className="flex items-center justify-between mb-3">
            <div className="w-10 h-10 rounded-xl bg-blue-500/10 flex items-center justify-center">
              <Briefcase className="w-5 h-5 text-blue-500" />
            </div>
          </div>
          <p className="text-2xl font-bold">{stats.activeJobs}</p>
          <p className="text-sm text-muted-foreground mt-1">Active Jobs</p>
        </div>

        <div className="bg-card rounded-2xl border border-border p-5 hover:shadow-lg transition-all">
          <div className="flex items-center justify-between mb-3">
            <div className="w-10 h-10 rounded-xl bg-green-500/10 flex items-center justify-center">
              <Users className="w-5 h-5 text-green-500" />
            </div>
          </div>
          <p className="text-2xl font-bold">{stats.totalApplicants}</p>
          <p className="text-sm text-muted-foreground mt-1">Total Applicants</p>
        </div>

        <div className="bg-card rounded-2xl border border-border p-5 hover:shadow-lg transition-all">
          <div className="flex items-center justify-between mb-3">
            <div className="w-10 h-10 rounded-xl bg-purple-500/10 flex items-center justify-center">
              <Eye className="w-5 h-5 text-purple-500" />
            </div>
          </div>
          <p className="text-2xl font-bold">{stats.profileViews}</p>
          <p className="text-sm text-muted-foreground mt-1">Profile Views</p>
        </div>

        <div className="bg-card rounded-2xl border border-border p-5 hover:shadow-lg transition-all">
          <div className="flex items-center justify-between mb-3">
            <div className="w-10 h-10 rounded-xl bg-orange-500/10 flex items-center justify-center">
              <Star className="w-5 h-5 text-orange-500" />
            </div>
          </div>
          <p className="text-2xl font-bold">{stats.avgMatchScore}%</p>
          <p className="text-sm text-muted-foreground mt-1">AI Match Score</p>
        </div>
      </div>

      <div className="grid lg:grid-cols-3 gap-6">
        {/* Posted Jobs */}
        <div className="lg:col-span-2">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-lg font-semibold">Posted Jobs</h2>
            <Button variant="ghost" size="sm" className="text-primary" asChild>
              <Link to="/company/jobs">
                View all
                <ChevronRight className="w-4 h-4 ml-1" />
              </Link>
            </Button>
          </div>
          <div className="space-y-4">
            {postedJobs.length === 0 ? (
              <div className="bg-card rounded-xl border border-border p-8 text-center">
                <p className="text-muted-foreground">No jobs posted yet.</p>
                <Button className="mt-4" asChild>
                  <Link to="/company/post-job">Post Your First Job</Link>
                </Button>
              </div>
            ) : (
              postedJobs.map((job, i) => (
                <div
                  key={job.id}
                  className="bg-card rounded-xl border border-border p-5 hover:shadow-lg transition-all cursor-pointer"
                  style={{
                    opacity: isVisible ? 1 : 0,
                    transform: isVisible ? "translateY(0)" : "translateY(20px)",
                    transition: `opacity 0.5s ease-out, transform 0.5s ease-out`,
                    transitionDelay: `${i * 0.05}s`,
                  }}
                  onClick={() => handleJobView(job.id)}
                >
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                    <div>
                      <h3 className="font-semibold">{job.title}</h3>
                      <div className="flex flex-wrap items-center gap-3 mt-1 text-sm text-muted-foreground">
                        <span className="flex items-center gap-1">
                          <Users className="w-3.5 h-3.5" />
                          {job.nombreCandidatures || 0} applicants
                        </span>
                        <span className="flex items-center gap-1">
                          <Eye className="w-3.5 h-3.5" />
                          {job.views || 0} views
                        </span>
                        <span className="flex items-center gap-1">
                          <Calendar className="w-3.5 h-3.5" />
                          {job.createdAtFormatted}
                        </span>
                      </div>
                    </div>
                    <div className="text-left sm:text-right">
                      <Badge className="bg-green-100 text-green-700">
                        active
                      </Badge>
                      <p className="text-xs text-muted-foreground mt-1">
                        {job.matchScore || 75}% AI match
                      </p>
                    </div>
                  </div>
                  <div className="mt-3">
                    <div className="flex justify-between text-sm mb-1">
                      <span>Application rate</span>
                      <span className="font-medium">
                        {job.views > 0 ? Math.round(((job.nombreCandidatures || 0) / job.views) * 100) : 0}%
                      </span>
                    </div>
                    <Progress 
                      value={job.views > 0 ? Math.round(((job.nombreCandidatures || 0) / job.views) * 100) : 0} 
                      className="h-2" 
                    />
                  </div>
                </div>
              ))
            )}
          </div>
        </div>

        {/* AI-Powered Candidate Ranking */}
        <div>
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-lg font-semibold flex items-center gap-2">
              <Zap className="w-5 h-5 text-primary" />
              AI-Powered Candidates
            </h2>
            <Button variant="ghost" size="sm" className="text-primary" asChild>
              <Link to="/company/candidates">
                View all
                <ChevronRight className="w-4 h-4 ml-1" />
              </Link>
            </Button>
          </div>
          <div className="space-y-3">
            {topCandidates.length === 0 ? (
              <div className="bg-card rounded-xl border border-border p-6 text-center">
                <p className="text-muted-foreground text-sm">No candidates yet</p>
                <p className="text-xs text-muted-foreground mt-1">Post jobs to see matching candidates</p>
              </div>
            ) : (
              topCandidates.map((candidate, i) => (
                <div
                  key={candidate.id}
                  className="bg-card rounded-xl border border-border p-4 hover:shadow-lg transition-all cursor-pointer"
                  style={{
                    opacity: isVisible ? 1 : 0,
                    transform: isVisible ? "translateY(0)" : "translateY(20px)",
                    transition: `opacity 0.5s ease-out, transform 0.5s ease-out`,
                    transitionDelay: `${i * 0.1}s`,
                  }}
                  onClick={() => setSelectedCandidate(selectedCandidate === candidate.id ? null : candidate.id)}
                >
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-full bg-gradient-to-r from-blue-500 to-purple-600 flex items-center justify-center text-white font-bold">
                      {candidate.avatar}
                    </div>
                    <div className="flex-1">
                      <div className="flex items-center justify-between flex-wrap gap-2">
                        <p className="font-medium">{candidate.name}</p>
                        <div className="text-sm font-bold text-green-600">{candidate.matchScore}%</div>
                      </div>
                      <p className="text-xs text-muted-foreground">{candidate.position}</p>
                      <div className="flex flex-wrap gap-1 mt-1">
                        {candidate.skills?.map((skill, idx) => (
                          <Badge key={idx} variant="secondary" className="text-xs">
                            {skill}
                          </Badge>
                        ))}
                      </div>
                    </div>
                  </div>
                  <div className="mt-3 flex gap-2">
                    <Button 
                      size="sm" 
                      className="flex-1 bg-gradient-to-r from-blue-500 to-purple-600 text-white"
                      onClick={(e) => {
                        e.stopPropagation();
                        handleContactCandidate(candidate);
                      }}
                    >
                      Contact
                    </Button>
                    <Button size="sm" variant="outline" asChild>
                      <Link to={`/company/candidates/${candidate.id}`}>
                        Profile
                      </Link>
                    </Button>
                  </div>
                  
                  {selectedCandidate === candidate.id && (
                    <div className="mt-4 pt-4 border-t border-border">
                      <AIMatchingCard 
                        score={candidate.matchScore} 
                        details={candidate.matchDetails}
                        candidateName={candidate.name}
                      />
                    </div>
                  )}
                </div>
              ))
            )}
          </div>
        </div>
      </div>

      {/* AI Insight */}
      <div
        className="bg-gradient-to-r from-blue-50 to-purple-50 rounded-2xl p-4 border border-blue-100"
        style={{
          opacity: isVisible ? 1 : 0,
          transition: "opacity 0.5s ease-out",
          transitionDelay: "0.3s",
        }}
      >
        <div className="flex items-start gap-3">
          <div className="tw-8 h-8 rounded-xl bg-blue-100 flex items-center justify-center flex-shrink-0">
            <TrendingUp className="w-4 h-4 text-blue-600" />
          </div>
          <div className="flex-1">
            <p className="font-medium">AI Hiring Insight</p>
            <p className="text-sm text-muted-foreground">{aiInsight}</p>
          </div>
          <Button size="sm" variant="outline" className="flex-shrink-0" asChild>
            <Link to="/company/analytics">
              View Analytics
            </Link>
          </Button>
        </div>
      </div>
    </div>
  );
};

export default CompanyDashboard;