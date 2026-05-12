// src/pages/SavedJobsPage.jsx - COMPLETE WORKING VERSION
import { useState, useEffect } from "react";
import { Link, useNavigate } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { MapPin, Briefcase, Heart, Trash2, Search, Loader2 } from "lucide-react";
import { toast } from "sonner";
import { useAuth } from "@/context/AuthContext";
import api from "@/services/api";

const SavedJobsPage = () => {
  const [savedJobs, setSavedJobs] = useState([]);
  const [search, setSearch] = useState("");
  const [isVisible, setIsVisible] = useState(false);
  const [loading, setLoading] = useState(true);
  const [removingId, setRemovingId] = useState(null);
  const { user, isAuthenticated } = useAuth();
  const navigate = useNavigate();

  useEffect(() => {
    setIsVisible(true);
    
    if (!user && !isAuthenticated) {
      navigate("/login");
      return;
    }
    
    if (user) {
      fetchSavedJobs();
    } else {
      setLoading(false);
    }
  }, [user, isAuthenticated, navigate]);

  const fetchSavedJobs = async () => {
    setLoading(true);
    try {
      const response = await api.GetSavedJobs();
      console.log("📥 Fetched saved jobs:", response.data);
      
      let jobs = [];
      if (response.data?.success && response.data?.data) {
        jobs = response.data.data;
      } else if (Array.isArray(response.data)) {
        jobs = response.data;
      } else if (response.data?.data && Array.isArray(response.data.data)) {
        jobs = response.data.data;
      }
      
      setSavedJobs(jobs);
    } catch (error) {
      console.error("❌ Error fetching saved jobs:", error);
      
      // Fallback to localStorage
      const stored = localStorage.getItem("savedJobsData");
      if (stored) {
        const parsed = JSON.parse(stored);
        setSavedJobs(parsed);
        toast.info("Using locally saved jobs");
      }
    } finally {
      setLoading(false);
    }
  };

  const removeSavedJob = async (jobId, title) => {
    setRemovingId(jobId);
    try {
      await api.UnsaveJob(jobId);
      setSavedJobs(prev => prev.filter(job => job.id !== jobId && job.jobId !== jobId));
      toast.success(`${title} removed from saved jobs`);
    } catch (error) {
      console.error("❌ Error removing saved job:", error);
      
      // Fallback to localStorage removal
      const updatedJobs = savedJobs.filter(job => job.id !== jobId && job.jobId !== jobId);
      setSavedJobs(updatedJobs);
      localStorage.setItem("savedJobsData", JSON.stringify(updatedJobs));
      toast.success(`${title} removed from saved jobs`);
    } finally {
      setRemovingId(null);
    }
  };

  const handleApply = (job) => {
    if (!user) {
      toast.error("Please login to apply");
      navigate("/login");
      return;
    }
    navigate(`/jobs/${job.id || job.jobId}`);
  };

  const filteredJobs = savedJobs.filter(job =>
    job.title?.toLowerCase().includes(search.toLowerCase()) ||
    job.company?.toLowerCase().includes(search.toLowerCase())
  );

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[400px]">
        <Loader2 className="w-8 h-8 animate-spin text-primary" />
      </div>
    );
  }

  if (!user) {
    return null;
  }

  return (
    <div className="space-y-4">
      <div className="bg-card rounded-2xl border border-border shadow-sm p-6">
        <div className="mb-6">
          <h1 className="text-2xl font-bold">Saved Jobs</h1>
          <p className="text-muted-foreground text-sm mt-1">
            Jobs you've saved for later review
          </p>
        </div>

        <div className="relative max-w-md mb-4">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
          <Input
            placeholder="Search saved jobs..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="pl-10"
          />
        </div>

        <p className="text-sm text-muted-foreground mb-4">
          {filteredJobs.length} saved job{filteredJobs.length !== 1 ? "s" : ""}
        </p>

        <div className="space-y-3">
          {filteredJobs.map((job, i) => (
            <div
              key={job.id || job.jobId}
              className="bg-muted/30 rounded-xl border border-border p-4 hover:shadow-elevated transition-all group"
              style={{
                opacity: isVisible ? 1 : 0,
                transform: isVisible ? "translateY(0)" : "translateY(20px)",
                transition: `opacity 0.5s ease-out, transform 0.5s ease-out`,
                transitionDelay: `${i * 0.1}s`,
              }}
            >
              <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
                <div className="flex items-start gap-3 flex-1">
                  <div className="w-10 h-10 rounded-xl bg-gradient-primary flex items-center justify-center text-white font-bold text-sm flex-shrink-0">
                    {job.logo || job.company?.charAt(0) || "J"}
                  </div>
                  <div className="flex-1">
                    <h3 className="font-semibold group-hover:text-primary transition-colors">
                      {job.title}
                    </h3>
                    <p className="text-sm text-muted-foreground">{job.company}</p>
                    
                    <div className="flex flex-wrap items-center gap-2 mt-1 text-xs text-muted-foreground">
                      <span className="flex items-center gap-1">
                        <MapPin className="w-3 h-3" />
                        {job.location || "Location not specified"}
                      </span>
                      <span className="flex items-center gap-1">
                        <Briefcase className="w-3 h-3" />
                        {job.type || "Full-time"}
                      </span>
                      {job.salary && (
                        <span className="font-medium text-foreground">
                          {job.salary}
                        </span>
                      )}
                    </div>
                    
                    {job.tags && job.tags.length > 0 && (
                      <div className="flex flex-wrap gap-1 mt-2">
                        {job.tags.slice(0, 3).map((tag, idx) => (
                          <Badge key={idx} variant="secondary" className="text-xs">
                            {tag}
                          </Badge>
                        ))}
                      </div>
                    )}
                    
                    <p className="text-xs text-muted-foreground mt-2">
                      Saved on {new Date(job.savedDate).toLocaleDateString()}
                    </p>
                  </div>
                </div>
                
                <div className="flex flex-col items-end gap-2">
                  {job.matchScore && (
                    <div className="text-center">
                      <div className="text-lg font-bold text-accent">{job.matchScore}%</div>
                      <p className="text-xs text-muted-foreground">match</p>
                    </div>
                  )}
                  <div className="flex gap-2">
                    <Button
                      size="sm"
                      className="bg-gradient-primary"
                      onClick={() => handleApply(job)}
                    >
                      Apply Now
                    </Button>
                    <Button
                      size="sm"
                      variant="outline"
                      onClick={() => removeSavedJob(job.id || job.jobId, job.title)}
                      disabled={removingId === (job.id || job.jobId)}
                    >
                      {removingId === (job.id || job.jobId) ? (
                        <Loader2 className="w-4 h-4 animate-spin" />
                      ) : (
                        <Trash2 className="w-4 h-4 text-destructive" />
                      )}
                    </Button>
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>

        {filteredJobs.length === 0 && (
          <div className="text-center py-12">
            <Heart className="w-12 h-12 text-muted-foreground mx-auto mb-3" />
            <h3 className="text-base font-semibold mb-1">No saved jobs</h3>
            <p className="text-sm text-muted-foreground">
              Start saving jobs to see them here
            </p>
            <Button className="mt-3 bg-gradient-primary" asChild>
              <Link to="/jobs">Browse Jobs</Link>
            </Button>
          </div>
        )}
      </div>
    </div>
  );
};

export default SavedJobsPage;