// src/pages/company/MyJobsPage.jsx - COMPLETE CORRECTED VERSION
import { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { 
  Briefcase, 
  MapPin, 
  Users, 
  Eye, 
  Edit2, 
  Trash2, 
  Plus, 
  Calendar, 
  TrendingUp,
  Loader2,
  RefreshCw
} from "lucide-react";
import { toast } from "sonner";
import api from "@/services/api";
import { useAuth } from "@/context/AuthContext";

const MyJobsPage = () => {
  const { user } = useAuth();
  const [jobs, setJobs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [deletingId, setDeletingId] = useState(null);
  const [isVisible, setIsVisible] = useState(false);

  useEffect(() => {
    setIsVisible(true);
    fetchJobs();
  }, []);

  const fetchJobs = async () => {
    setLoading(true);
    console.log("🔄 Fetching jobs from API...");
    
    try {
      // Use the correct endpoint for company jobs
      const response = await api.GetCompanyJobsByCompanyId(user?.id);
      
      console.log("📥 Raw API Response:", response);
      
      if (response?.data?.success) {
        const jobsData = response.data.data;
        console.log(`📋 Received ${jobsData?.length || 0} jobs from backend`);
        
        if (!jobsData || jobsData.length === 0) {
          console.warn("⚠️ No jobs found for this company");
          setJobs([]);
          setLoading(false);
          return;
        }
        
        // Map Offreemploi fields to frontend format
        const formattedJobs = jobsData.map(job => ({
          id: job.id,
          title: job.titre || "Untitled",
          type: job.typeContrat || "Unknown",
          location: job.ville || "Unknown",
          description: job.description || "",
          salary: formatSalary(job.salaireMin, job.salaireMax),
          status: "active",
          posted: formatDate(job.created_at),
          applicants: job.nombreCandidatures || 0,
          views: job.vues || 0,
          matchRate: job.tauxMatch || 75,
        }));
        
        console.log(`✅ Formatted ${formattedJobs.length} jobs for display`);
        setJobs(formattedJobs);
      } else {
        console.error("❌ API returned success=false:", response?.data);
        setJobs([]);
      }
    } catch (error) {
      console.error("❌ Error fetching jobs:", error);
      toast.error(error.response?.data?.message || "Failed to load jobs");
      setJobs([]);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  const formatSalary = (min, max) => {
    if (!min && !max) return null;
    if (min && max && min > 0 && max > 0) {
      if (min >= 1000) {
        return `€${(min / 1000).toFixed(0)}k - €${(max / 1000).toFixed(0)}k`;
      }
      return `€${min.toLocaleString()} - €${max.toLocaleString()}`;
    }
    if (min && min > 0) {
      return min >= 1000 ? `From €${(min / 1000).toFixed(0)}k` : `From €${min.toLocaleString()}`;
    }
    if (max && max > 0) {
      return max >= 1000 ? `Up to €${(max / 1000).toFixed(0)}k` : `Up to €${max.toLocaleString()}`;
    }
    return null;
  };

  const formatDate = (dateString) => {
    if (!dateString) return "Recently";
    try {
      const date = new Date(dateString);
      const now = new Date();
      const diffTime = Math.abs(now - date);
      const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
      
      if (diffDays === 0) return "Today";
      if (diffDays === 1) return "Yesterday";
      if (diffDays < 7) return `${diffDays} days ago`;
      if (diffDays < 30) return `${Math.floor(diffDays / 7)} weeks ago`;
      return date.toLocaleDateString();
    } catch (error) {
      return "Recently";
    }
  };

  const handleRefresh = () => {
    setRefreshing(true);
    fetchJobs();
  };

  const deleteJob = async (id, title) => {
    console.log(`🗑️ Deleting job: ${title} (ID: ${id})`);
    setDeletingId(id);
    
    try {
      const response = await api.DeleteCompanyJob(id);
      
      if (response.data?.success) {
        setJobs(prev => prev.filter(job => job.id !== id));
        toast.success(`${title} has been deleted`);
        console.log(`✅ Job deleted successfully`);
      } else {
        throw new Error(response.data?.message || "Delete failed");
      }
    } catch (error) {
      console.error("❌ Error deleting job:", error);
      toast.error(error.response?.data?.message || "Failed to delete job");
    } finally {
      setDeletingId(null);
    }
  };

  // Calculate stats
  const totalJobs = jobs.length;
  const activeJobs = jobs.filter(j => j.status === "active").length;
  const totalApplicants = jobs.reduce((sum, j) => sum + (j.applicants || 0), 0);
  const totalViews = jobs.reduce((sum, j) => sum + (j.views || 0), 0);

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[400px]">
        <div className="text-center">
          <Loader2 className="w-8 h-8 animate-spin text-primary mx-auto mb-4" />
          <p className="text-muted-foreground">Loading jobs...</p>
        </div>
      </div>
    );
  }

  return (
    <div>
      <div className="bg-card rounded-2xl border border-border shadow-sm p-6">
        <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-3 mb-6">
          <div>
            <h1 className="text-2xl font-bold">My Jobs</h1>
            <p className="text-muted-foreground text-sm">Manage your job postings</p>
          </div>
          <div className="flex gap-2">
            <Button 
              variant="outline" 
              size="sm" 
              onClick={handleRefresh}
              disabled={refreshing}
            >
              <RefreshCw className={`w-4 h-4 mr-2 ${refreshing ? "animate-spin" : ""}`} />
              Refresh
            </Button>
            <Button className="bg-gradient-to-r from-[#48a3e0] to-[#ff3c00]" asChild>
              <Link to="/company/post-job">
                <Plus className="w-4 h-4 mr-2" />
                Post New Job
              </Link>
            </Button>
          </div>
        </div>

        {/* Stats Cards */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-3 mb-6">
          <div className="bg-muted/30 rounded-xl p-3 text-center">
            <p className="text-2xl font-bold text-primary">{totalJobs}</p>
            <p className="text-xs text-muted-foreground">Total Jobs</p>
          </div>
          <div className="bg-muted/30 rounded-xl p-3 text-center">
            <p className="text-2xl font-bold text-green-600">{activeJobs}</p>
            <p className="text-xs text-muted-foreground">Active</p>
          </div>
          <div className="bg-muted/30 rounded-xl p-3 text-center">
            <p className="text-2xl font-bold text-blue-600">{totalApplicants}</p>
            <p className="text-xs text-muted-foreground">Applicants</p>
          </div>
          <div className="bg-muted/30 rounded-xl p-3 text-center">
            <p className="text-2xl font-bold text-purple-600">{totalViews}</p>
            <p className="text-xs text-muted-foreground">Views</p>
          </div>
        </div>

        {/* Jobs List */}
        {jobs.length === 0 ? (
          <div className="text-center py-12">
            <Briefcase className="w-16 h-16 text-muted-foreground mx-auto mb-4" />
            <h3 className="text-lg font-semibold mb-2">No jobs posted yet</h3>
            <p className="text-sm text-muted-foreground mb-4">
              Start by posting your first job opportunity
            </p>
            <Button className="bg-gradient-to-r from-[#48a3e0] to-[#ff3c00]" asChild>
              <Link to="/company/post-job">
                <Plus className="w-4 h-4 mr-2" />
                Post a Job
              </Link>
            </Button>
          </div>
        ) : (
          <div className="space-y-4">
            {jobs.map((job, index) => (
              <div
                key={job.id}
                className="bg-white dark:bg-gray-900 rounded-xl border border-gray-200 dark:border-gray-800 p-5 hover:shadow-lg transition-all duration-300"
                style={{
                  opacity: isVisible ? 1 : 0,
                  transform: isVisible ? "translateY(0)" : "translateY(20px)",
                  transition: `opacity 0.3s ease-out, transform 0.3s ease-out`,
                  transitionDelay: `${index * 0.05}s`,
                }}
              >
                <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
                  <div className="flex-1">
                    <div className="flex items-start gap-4">
                      <div className="w-12 h-12 rounded-xl bg-gradient-to-r from-[#48a3e0] to-[#ff3c00] flex items-center justify-center text-white font-bold text-lg shadow-md flex-shrink-0">
                        {job.title.split(" ").map(w => w[0]).join("").slice(0, 2).toUpperCase()}
                      </div>
                      <div className="flex-1">
                        <h3 className="text-lg font-semibold text-gray-900 dark:text-white">{job.title}</h3>
                        <div className="flex flex-wrap items-center gap-3 mt-2 text-sm text-gray-500 dark:text-gray-400">
                          <span className="flex items-center gap-1">
                            <Briefcase className="w-4 h-4" />
                            {job.type}
                          </span>
                          <span className="flex items-center gap-1">
                            <MapPin className="w-4 h-4" />
                            {job.location}
                          </span>
                          <span className="flex items-center gap-1">
                            <Calendar className="w-4 h-4" />
                            Posted {job.posted}
                          </span>
                          {job.salary && (
                            <span className="flex items-center gap-1">
                              <TrendingUp className="w-4 h-4" />
                              {job.salary}
                            </span>
                          )}
                        </div>
                        <div className="flex flex-wrap items-center gap-4 mt-2 text-sm">
                          <span className="flex items-center gap-1 text-gray-600 dark:text-gray-300">
                            <Users className="w-4 h-4" />
                            {job.applicants} applicants
                          </span>
                          <span className="flex items-center gap-1 text-gray-600 dark:text-gray-300">
                            <Eye className="w-4 h-4" />
                            {job.views} views
                          </span>
                          <span className="flex items-center gap-1 text-green-600">
                            <TrendingUp className="w-4 h-4" />
                            {job.matchRate}% match
                          </span>
                        </div>
                      </div>
                    </div>
                  </div>
                  <div className="flex flex-col items-end gap-3">
                    <Badge className="bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400">
                      Active
                    </Badge>
                    <div className="flex gap-2">
                      <Button variant="outline" size="sm" asChild>
                        <Link to={`/company/jobs/${job.id}`}>
                          <Eye className="w-4 h-4 mr-1" />
                          View
                        </Link>
                      </Button>
                      <Button variant="outline" size="sm" asChild>
                        <Link to={`/company/edit-job/${job.id}`}>
                          <Edit2 className="w-4 h-4" />
                        </Link>
                      </Button>
                      <Button 
                        variant="ghost" 
                        size="sm" 
                        onClick={() => deleteJob(job.id, job.title)} 
                        className="text-red-600 hover:text-red-700 hover:bg-red-50 dark:hover:bg-red-950/20"
                        disabled={deletingId === job.id}
                      >
                        {deletingId === job.id ? (
                          <Loader2 className="w-4 h-4 animate-spin" />
                        ) : (
                          <Trash2 className="w-4 h-4" />
                        )}
                      </Button>
                    </div>
                  </div>
                </div>
                
                {/* Application Rate Progress Bar */}
                {job.applicants > 0 && job.views > 0 && (
                  <div className="mt-4 pt-4 border-t border-gray-100 dark:border-gray-800">
                    <div className="flex justify-between text-xs mb-2">
                      <span className="text-gray-600 dark:text-gray-400">Application rate</span>
                      <span className="font-medium text-gray-900 dark:text-white">
                        {Math.round((job.applicants / job.views) * 100)}%
                      </span>
                    </div>
                    <Progress 
                      value={Math.round((job.applicants / job.views) * 100)} 
                      className="h-2" 
                    />
                  </div>
                )}
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export default MyJobsPage;