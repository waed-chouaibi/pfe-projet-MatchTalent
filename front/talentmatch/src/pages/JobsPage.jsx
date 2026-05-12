// src/pages/JobsPage.jsx - COMPLETE CORRECTED VERSION WITH CV UPLOAD
import { useState, useEffect, useCallback } from "react";
import { useNavigate, useLocation, useSearchParams } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import {
  Search,
  MapPin,
  Briefcase,
  Heart,
  Building2,
  Clock,
  Brain,
  Loader2,
  RefreshCw,
  DollarSign,
  Plus,
} from "lucide-react";
import { toast } from "sonner";
import AIMatchingCard from "@/components/AIMatchingCard";
import ApplyJobModal from "@/components/ApplyJobModal";
import CreateJobModal from "@/components/CreateJobModal";
import { useAuth } from "@/context/AuthContext";
import useRecentlyViewed from "@/hooks/useRecentlyViewed";
import api from "../services/api";
import { mapJobsToFrontend } from "../utils/jobMapper";

const JOBS_PER_PAGE = 10;

const JobsPage = () => {
  const [jobs, setJobs] = useState([]);
  const [filteredJobs, setFilteredJobs] = useState([]);
  const [search, setSearch] = useState("");
  const [location, setLocation] = useState("");
  const [savedJobs, setSavedJobs] = useState([]);
  const [isVisible, setIsVisible] = useState(false);
  const [selectedType, setSelectedType] = useState("all");
  const [showAIDetails, setShowAIDetails] = useState(null);
  const [selectedJob, setSelectedJob] = useState(null);
  const [isApplyModalOpen, setIsApplyModalOpen] = useState(false);
  const [isCreateModalOpen, setIsCreateModalOpen] = useState(false);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [savingJobId, setSavingJobId] = useState(null);
  const [currentPage, setCurrentPage] = useState(1);
  const [totalJobs, setTotalJobs] = useState(0);
  const [totalPages, setTotalPages] = useState(1);
  
  const navigate = useNavigate();
  const locationState = useLocation();
  const [searchParams] = useSearchParams();
  const { user, setPendingJobApplication, isCandidate } = useAuth();
  const { addToRecentlyViewed } = useRecentlyViewed();

  // Fetch jobs from backend using the unified endpoint
  const fetchJobs = useCallback(async (page = 1, searchTerm = search, locationTerm = location, type = selectedType) => {
    setLoading(true);
    try {
      const params = {
        page,
        limit: JOBS_PER_PAGE,
      };
      
      if (searchTerm && searchTerm.trim()) params.search = searchTerm;
      if (locationTerm && locationTerm.trim()) params.location = locationTerm;
      if (type && type !== "all") params.typeContrat = type;
      
      const response = await api.GetAllCompanyJobs(params);
      
      if (response?.data?.success) {
        const mappedJobs = mapJobsToFrontend(response.data.data || []);
        setJobs(mappedJobs);
        setFilteredJobs(mappedJobs);
        setTotalJobs(response.data.total || mappedJobs.length);
        setTotalPages(response.data.totalPages || Math.ceil((response.data.total || mappedJobs.length) / JOBS_PER_PAGE));
      } else {
        setJobs([]);
        setFilteredJobs([]);
        setTotalJobs(0);
      }
    } catch (error) {
      console.error("Error fetching jobs:", error);
      toast.error(error.response?.data?.message || "Failed to load jobs");
      setJobs([]);
      setFilteredJobs([]);
    } finally {
      setLoading(false);
    }
  }, [search, location, selectedType]);

  const refreshJobs = useCallback(async () => {
    setRefreshing(true);
    await fetchJobs(currentPage, search, location, selectedType);
    setRefreshing(false);
  }, [fetchJobs, currentPage, search, location, selectedType]);

  useEffect(() => {
    setIsVisible(true);
    fetchJobs(1);
    loadSavedJobs();
  }, []);

  useEffect(() => {
    setCurrentPage(1);
    fetchJobs(1);
  }, [search, location, selectedType]);

  const loadSavedJobs = () => {
    const saved = localStorage.getItem("savedJobs");
    if (saved) {
      setSavedJobs(JSON.parse(saved));
    }
  };

  useEffect(() => {
    const searchQuery = searchParams.get("search");
    if (searchQuery) {
      setSearch(searchQuery);
    }
  }, [searchParams]);

  useEffect(() => {
    if (locationState.state?.openApplyModal && locationState.state?.job) {
      setSelectedJob(locationState.state.job);
      setIsApplyModalOpen(true);
      window.history.replaceState({}, document.title);
    }
  }, [locationState.state]);

  const handleSearchClick = () => {
    setCurrentPage(1);
    fetchJobs(1);
  };

  const handleJobClick = (job) => {
    addToRecentlyViewed({
      id: job.id,
      title: job.title,
      company: job.company,
      location: job.location,
      type: job.type,
      salary: job.salary,
      logo: job.company?.charAt(0) || "C",
      tags: job.skills || [],
      matchScore: job.matchScore || 75,
    });
    navigate(`/jobs/${job.id}`);
  };

  const handleApplyClick = (job, event) => {
    event.stopPropagation();
    if (!user) {
      setPendingJobApplication(job);
      navigate("/login", { 
        state: { 
          from: { pathname: "/jobs" },
          applyJob: job 
        } 
      });
      return;
    }
    if (!isCandidate) {
      toast.error("Only candidates can apply for jobs");
      return;
    }
    setSelectedJob(job);
    setIsApplyModalOpen(true);
  };

  const handleApplySubmit = async () => {
    // This is called after successful application submission
    setIsApplyModalOpen(false);
    setSelectedJob(null);
    // Refresh jobs to update any applied status if needed
    refreshJobs();
  };

  const toggleSaveJob = async (jobId, jobTitle, event) => {
    event.stopPropagation();
    if (!user) {
      toast.error("Please login to save jobs");
      return;
    }

    setSavingJobId(jobId);
    try {
      const isSaved = savedJobs.includes(jobId);
      
      if (isSaved) {
        await api.UnsaveJob(jobId);
        const updatedSavedJobs = savedJobs.filter(id => id !== jobId);
        setSavedJobs(updatedSavedJobs);
        localStorage.setItem("savedJobs", JSON.stringify(updatedSavedJobs));
        toast.success("Job removed from saved");
      } else {
        await api.SaveJob(jobId);
        const updatedSavedJobs = [...savedJobs, jobId];
        setSavedJobs(updatedSavedJobs);
        localStorage.setItem("savedJobs", JSON.stringify(updatedSavedJobs));
        toast.success(`${jobTitle} saved successfully`);
      }
    } catch (error) {
      console.error("Save job error:", error);
      toast.error("Failed to save job");
    } finally {
      setSavingJobId(null);
    }
  };

  const handleJobCreated = (newJob) => {
    toast.success("Job posted successfully!");
    setIsCreateModalOpen(false);
    setCurrentPage(1);
    fetchJobs(1, "", "", "all");
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const jobTypes = ["all", "CDI", "CDD", "Stage", "Alternance", "Freelance"];

  const handlePageChange = (newPage) => {
    setCurrentPage(newPage);
    fetchJobs(newPage);
    window.scrollTo({ top: 400, behavior: "smooth" });
  };

  if (loading && jobs.length === 0) {
    return (
      <div className="pt-24 pb-16 min-h-screen bg-background">
        <div className="container mx-auto px-4">
          <div className="space-y-4">
            {[1, 2, 3, 4].map((i) => (
              <div key={i} className="bg-card rounded-2xl border border-border p-6">
                <div className="flex items-start gap-4">
                  <Skeleton className="w-14 h-14 rounded-xl" />
                  <div className="flex-1 space-y-2">
                    <Skeleton className="h-6 w-48" />
                    <Skeleton className="h-4 w-32" />
                    <div className="flex gap-2">
                      <Skeleton className="h-4 w-24" />
                      <Skeleton className="h-4 w-24" />
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="pt-24 pb-16 min-h-screen bg-background">
      {/* Hero Section */}
      <div className="bg-gradient-to-r from-primary to-secondary text-white py-12">
        <div className="container mx-auto px-4">
          <h1 className="text-3xl md:text-4xl font-bold text-center mb-4">Find Your Dream Job</h1>
          <p className="text-center text-white/80 mb-8 max-w-2xl mx-auto">
            Discover thousands of opportunities matched to your skills and preferences
          </p>

          <div className="max-w-3xl mx-auto">
            <div className="bg-white rounded-2xl shadow-xl p-2 flex flex-col md:flex-row gap-2">
              <div className="flex-1 relative">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-muted-foreground" />
                <Input
                  placeholder="Job title, keyword, or company"
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  className="pl-10 border-0 focus:ring-0"
                  onKeyDown={(e) => e.key === 'Enter' && handleSearchClick()}
                />
              </div>
              <div className="flex-1 relative">
                <MapPin className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-muted-foreground" />
                <Input
                  placeholder="Location or remote"
                  value={location}
                  onChange={(e) => setLocation(e.target.value)}
                  className="pl-10 border-0 focus:ring-0"
                  onKeyDown={(e) => e.key === 'Enter' && handleSearchClick()}
                />
              </div>
              <Button 
                className="bg-gradient-primary hover:shadow-glow transition-all px-8"
                onClick={handleSearchClick}
              >
                Search Jobs
              </Button>
            </div>
          </div>
        </div>
      </div>

      <div className="container mx-auto px-4 py-8">
        {/* Action Buttons */}
        <div className="flex justify-between items-center mb-6 flex-wrap gap-4">
          <div className="flex flex-wrap gap-4">
            <div className="flex items-center gap-2">
              <span className="text-sm font-medium">Job Type:</span>
              <div className="flex flex-wrap gap-2">
                {jobTypes.map((type) => (
                  <button
                    key={type}
                    onClick={() => setSelectedType(type)}
                    className={`px-3 py-1 rounded-full text-sm transition-colors ${
                      selectedType === type
                        ? "bg-gradient-to-r from-primary to-secondary text-white"
                        : "bg-muted text-muted-foreground hover:bg-muted/80"
                    }`}
                  >
                    {type === "all" ? "All" : type}
                  </button>
                ))}
              </div>
            </div>
          </div>

          <div className="flex gap-2">
            {user?.role === "entreprise" && (
              <Button 
                onClick={() => setIsCreateModalOpen(true)}
                className="bg-gradient-primary"
              >
                <Plus className="w-4 h-4 mr-2" />
                Post a Job
              </Button>
            )}
            <Button 
              variant="outline" 
              size="sm" 
              onClick={refreshJobs}
              disabled={refreshing}
            >
              <RefreshCw className={`w-4 h-4 mr-2 ${refreshing ? "animate-spin" : ""}`} />
              Refresh
            </Button>
          </div>
        </div>

        {/* Results Count */}
        <div className="mb-6 flex justify-between items-center">
          <p className="text-sm text-muted-foreground">
            Found {totalJobs} job{totalJobs !== 1 ? "s" : ""}
          </p>
        </div>

        {/* Jobs List */}
        <div className="space-y-4">
          {filteredJobs.map((job, i) => (
            <div
              key={job.id}
              className="bg-card rounded-2xl border border-border p-6 hover:shadow-elevated hover:-translate-y-1 transition-all group cursor-pointer"
              onClick={() => handleJobClick(job)}
              style={{
                opacity: isVisible ? 1 : 0,
                transform: isVisible ? "translateY(0)" : "translateY(20px)",
                transition: `opacity 0.5s ease-out, transform 0.5s ease-out`,
                transitionDelay: `${i * 0.05}s`,
              }}
            >
              <div className="flex flex-col md:flex-row justify-between gap-4">
                <div className="flex items-start gap-4 flex-1">
                  <div className="w-14 h-14 rounded-xl bg-gradient-primary flex items-center justify-center text-white font-bold text-lg flex-shrink-0">
                    {job.company?.charAt(0) || "C"}
                  </div>
                  <div className="flex-1">
                    <h3 className="font-semibold text-xl group-hover:text-primary transition-colors">
                      {job.title}
                    </h3>
                    <p className="text-muted-foreground">{job.company}</p>
                    <div className="flex flex-wrap items-center gap-x-4 gap-y-2 mt-2 text-sm text-muted-foreground">
                      <span className="flex items-center gap-1"><MapPin className="w-3.5 h-3.5" />{job.location}</span>
                      <span className="flex items-center gap-1"><Briefcase className="w-3.5 h-3.5" />{job.type}</span>
                      <span className="flex items-center gap-1"><Clock className="w-3.5 h-3.5" />{job.createdAtFormatted}</span>
                      {job.salary && (
                        <span className="flex items-center gap-1"><DollarSign className="w-3.5 h-3.5" />{job.salary}</span>
                      )}
                    </div>
                    {job.skills && job.skills.length > 0 && (
                      <div className="flex flex-wrap gap-1.5 mt-3">
                        {job.skills.slice(0, 4).map((skill) => (
                          <Badge key={skill} variant="secondary" className="text-xs">{skill}</Badge>
                        ))}
                        {job.skills.length > 4 && (
                          <Badge variant="outline" className="text-xs">+{job.skills.length - 4}</Badge>
                        )}
                      </div>
                    )}
                  </div>
                </div>
                <div className="flex flex-col items-end gap-2">
                  <div className="flex gap-2">
                    <Button 
                      size="sm" 
                      className="bg-gradient-primary"
                      onClick={(e) => handleApplyClick(job, e)}
                    >
                      Apply Now
                    </Button>
                    <Button 
                      size="sm" 
                      variant="outline" 
                      onClick={(e) => toggleSaveJob(job.id, job.title, e)}
                      disabled={savingJobId === job.id}
                    >
                      {savingJobId === job.id ? (
                        <Loader2 className="w-4 h-4 animate-spin" />
                      ) : (
                        <Heart className={`w-4 h-4 ${savedJobs.includes(job.id) ? "fill-red-500 text-red-500" : ""}`} />
                      )}
                    </Button>
                  </div>
                  <Button 
                    size="sm" 
                    variant="ghost" 
                    className="mt-1"
                    onClick={(e) => {
                      e.stopPropagation();
                      setShowAIDetails(showAIDetails === job.id ? null : job.id);
                    }}
                  >
                    <Brain className="w-4 h-4 mr-2" />
                    {showAIDetails === job.id ? "Hide" : "Show"} AI Match
                  </Button>
                </div>
              </div>
              
              {/* AI Matching Details */}
              {showAIDetails === job.id && (
                <div className="mt-4 pt-4 border-t border-border" onClick={(e) => e.stopPropagation()}>
                  <AIMatchingCard 
                    score={job.matchScore || 75} 
                    details={[
                      { label: "Skills Match", score: Math.min(100, (job.matchScore || 75) + 5) },
                      { label: "Experience Match", score: job.matchScore || 75 },
                      { label: "Location Fit", score: Math.min(100, (job.matchScore || 75) + 10) },
                    ]}
                    jobTitle={job.title}
                  />
                </div>
              )}
            </div>
          ))}
        </div>

        {/* Pagination */}
        {totalPages > 1 && (
          <div className="flex justify-center gap-2 mt-8">
            <Button
              variant="outline"
              onClick={() => handlePageChange(currentPage - 1)}
              disabled={currentPage === 1}
            >
              Previous
            </Button>
            {[...Array(Math.min(5, totalPages))].map((_, i) => {
              let pageNum;
              if (totalPages <= 5) {
                pageNum = i + 1;
              } else if (currentPage <= 3) {
                pageNum = i + 1;
              } else if (currentPage >= totalPages - 2) {
                pageNum = totalPages - 4 + i;
              } else {
                pageNum = currentPage - 2 + i;
              }
              
              return (
                <Button
                  key={pageNum}
                  variant={currentPage === pageNum ? "default" : "outline"}
                  onClick={() => handlePageChange(pageNum)}
                  className={currentPage === pageNum ? "bg-gradient-primary" : ""}
                >
                  {pageNum}
                </Button>
              );
            })}
            <Button
              variant="outline"
              onClick={() => handlePageChange(currentPage + 1)}
              disabled={currentPage === totalPages}
            >
              Next
            </Button>
          </div>
        )}

        {filteredJobs.length === 0 && !loading && (
          <div className="text-center py-12">
            <Building2 className="w-16 h-16 text-muted-foreground mx-auto mb-4" />
            <h3 className="text-lg font-semibold mb-2">No jobs found</h3>
            <p className="text-muted-foreground mb-4">Try adjusting your search or filters</p>
            <Button variant="outline" onClick={() => {
              setSearch("");
              setLocation("");
              setSelectedType("all");
              fetchJobs(1);
            }}>
              Clear all filters
            </Button>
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
          jobId={selectedJob.id}
          onApply={handleApplySubmit}
        />
      )}

      {/* Create Job Modal */}
      {isCreateModalOpen && (
        <CreateJobModal
          isOpen={isCreateModalOpen}
          onClose={() => setIsCreateModalOpen(false)}
          onSuccess={handleJobCreated}
        />
      )}
    </div>
  );
};

export default JobsPage;