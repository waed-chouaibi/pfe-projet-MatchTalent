// src/pages/JobsByCityPage.jsx - GEOGRAPHIC VERSION
import { useState, useEffect, useCallback } from "react";
import { Link, useNavigate } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { 
  Search, MapPin, Briefcase, Clock, Heart, Loader2, Filter, X, 
  ChevronDown, ChevronUp, Building2, Star, TrendingUp, Navigation,
  AlertCircle, Globe
} from "lucide-react";
import { toast } from "sonner";
import { useAuth } from "@/context/AuthContext";
import ApplyJobModal from "@/components/ApplyJobModal";
import api from "../services/api";

const JobsByCityPage = () => {
  const [searchTerm, setSearchTerm] = useState("");
  const [debouncedSearch, setDebouncedSearch] = useState("");
  const [jobs, setJobs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [selectedJob, setSelectedJob] = useState(null);
  const [isApplyModalOpen, setIsApplyModalOpen] = useState(false);
  const [savedJobs, setSavedJobs] = useState([]);
  const [savingJobId, setSavingJobId] = useState(null);
  const [userLocation, setUserLocation] = useState(null);
  const [locationPermission, setLocationPermission] = useState(null);
  const [radius, setRadius] = useState(50);
  const [showFilters, setShowFilters] = useState(false);
  const [pagination, setPagination] = useState({
    page: 1,
    limit: 20,
    total: 0,
    totalPages: 0,
  });
  const [sortBy, setSortBy] = useState("distance");
  const [filtersApplied, setFiltersApplied] = useState(null);
  
  const { user } = useAuth();
  const navigate = useNavigate();

  // Get user location on mount
  useEffect(() => {
    getUserLocation();
  }, []);

  // Debounce search input
  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedSearch(searchTerm);
      setPagination(prev => ({ ...prev, page: 1 }));
    }, 500);
    return () => clearTimeout(timer);
  }, [searchTerm]);

  // Fetch jobs when dependencies change
  useEffect(() => {
    fetchJobs();
  }, [debouncedSearch, userLocation, radius, sortBy, pagination.page]);

  const getUserLocation = () => {
    if (!navigator.geolocation) {
      setLocationPermission("unsupported");
      return;
    }

    navigator.geolocation.getCurrentPosition(
      (position) => {
        setUserLocation({
          lat: position.coords.latitude,
          lng: position.coords.longitude,
        });
        setLocationPermission("granted");
        toast.success("Using your location to find nearby jobs");
      },
      (error) => {
        console.error("Location error:", error);
        setLocationPermission("denied");
        
        // Fallback: use city from user profile
        if (user?.ville) {
          toast.info(`Showing jobs in ${user.ville}. Enable location for better results.`);
        } else {
          toast.info("Enable location to see jobs near you");
        }
      },
      { enableHighAccuracy: true, timeout: 10000 }
    );
  };

  const fetchJobs = async () => {
    setLoading(true);
    setError(null);
    
    try {
      const params = {
        page: pagination.page,
        limit: pagination.limit,
        sortBy: sortBy,
      };
      
      // Priority 1: Search term overrides everything
      if (debouncedSearch) {
        params.search = debouncedSearch;
      } 
      // Priority 2: Use geolocation if available
      else if (userLocation && locationPermission === "granted") {
        params.lat = userLocation.lat;
        params.lng = userLocation.lng;
        params.radius = radius;
      }
      // Priority 3: Fallback to user's city from profile
      else if (user?.ville) {
        params.city = user.ville;
        if (user?.country) params.country = user.country;
        params.radius = radius;
      }
      
      console.log("📤 Fetching jobs with params:", params);
      
      const response = await api.SmartSearchJobs(params);
      
      if (response.data?.success) {
        const { jobs: fetchedJobs, total, page, totalPages, filters } = response.data.data;
        setJobs(fetchedJobs || []);
        setPagination({
          page: page || 1,
          limit: pagination.limit,
          total: total || 0,
          totalPages: totalPages || 0,
        });
        setFiltersApplied(filters);
      } else {
        throw new Error(response.data?.message || "Failed to fetch jobs");
      }
    } catch (error) {
      console.error("❌ Error fetching jobs:", error);
      setError(error.response?.data?.message || "Failed to load jobs. Please try again.");
      setJobs([]);
    } finally {
      setLoading(false);
    }
  };

  const toggleSaveJob = async (jobId, jobTitle) => {
    if (!user) {
      toast.error("Please login to save jobs");
      return;
    }

    setSavingJobId(jobId);
    try {
      const isSaved = savedJobs.includes(jobId);
      
      if (isSaved) {
        await api.UnsaveJob(jobId);
        setSavedJobs(prev => prev.filter(id => id !== jobId));
        localStorage.setItem("savedJobs", JSON.stringify(savedJobs.filter(id => id !== jobId)));
        toast.success("Job removed from saved");
      } else {
        await api.SaveJob(jobId);
        setSavedJobs(prev => [...prev, jobId]);
        localStorage.setItem("savedJobs", JSON.stringify([...savedJobs, jobId]));
        toast.success(`${jobTitle} saved successfully`);
      }
    } catch (error) {
      console.error("Save job error:", error);
    } finally {
      setSavingJobId(null);
    }
  };

  const applyToJob = async (job) => {
    if (!user) {
      navigate("/login", { state: { from: location.pathname, applyJob: job } });
      return;
    }
    
    try {
      await api.ApplyToJob(job.id);
      toast.success(`Successfully applied to ${job.title}!`);
    } catch (error) {
      console.error("Apply error:", error);
      toast.error("Failed to apply. Please try again.");
    }
  };

  const radiusOptions = [
    { value: 10, label: "10 km" },
    { value: 25, label: "25 km" },
    { value: 50, label: "50 km" },
    { value: 100, label: "100 km" },
    { value: 250, label: "250 km" },
  ];

  const sortOptions = [
    { value: "distance", label: "Nearest First", icon: Navigation },
    { value: "match_score", label: "Best Match", icon: Star },
    { value: "salary_desc", label: "Highest Salary", icon: TrendingUp },
    { value: "salary_asc", label: "Lowest Salary", icon: TrendingUp },
    { value: "date", label: "Newest First", icon: Clock },
  ];

  return (
    <div className="pt-20 pb-16 min-h-screen bg-gray-50 dark:bg-gray-900">
      {/* Hero Section */}
      <div className="bg-gradient-to-r from-primary/10 via-primary/5 to-secondary/10 py-8 border-b">
        <div className="container mx-auto px-4">
          <h1 className="text-3xl md:text-4xl font-bold text-center mb-2">
            Find Jobs Near You
          </h1>
          <p className="text-center text-muted-foreground mb-6 max-w-2xl mx-auto">
            Discover opportunities based on your location. We'll show you jobs within your preferred radius.
          </p>

          {/* Search Bar */}
          <div className="max-w-3xl mx-auto">
            <div className="relative flex gap-2">
              <div className="relative flex-1">
                <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-muted-foreground" />
                <Input
                  placeholder="Search by job title, company, skills..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="pl-12 pr-10 py-6 text-base bg-white dark:bg-gray-800 rounded-xl"
                />
                {searchTerm && (
                  <button
                    onClick={() => setSearchTerm("")}
                    className="absolute right-4 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground"
                  >
                    <X className="w-4 h-4" />
                  </button>
                )}
              </div>
              <Button
                onClick={() => setShowFilters(!showFilters)}
                variant="outline"
                className="px-4"
              >
                <Filter className="w-4 h-4 mr-2" />
                Filters
              </Button>
            </div>
          </div>
        </div>
      </div>

      {/* Filters Panel */}
      {showFilters && (
        <div className="bg-white dark:bg-gray-800 border-b py-4">
          <div className="container mx-auto px-4">
            <div className="flex flex-wrap items-center gap-6">
              {/* Radius Filter */}
              {locationPermission === "granted" && !debouncedSearch && (
                <div className="flex items-center gap-3">
                  <span className="text-sm font-medium">Within:</span>
                  <div className="flex gap-2">
                    {radiusOptions.map((option) => (
                      <Button
                        key={option.value}
                        variant={radius === option.value ? "default" : "outline"}
                        size="sm"
                        onClick={() => {
                          setRadius(option.value);
                          setPagination(prev => ({ ...prev, page: 1 }));
                        }}
                      >
                        {option.label}
                      </Button>
                    ))}
                  </div>
                </div>
              )}
              
              {/* Sort By */}
              <div className="flex items-center gap-3">
                <span className="text-sm font-medium">Sort by:</span>
                <div className="flex gap-2">
                  {sortOptions.map((option) => (
                    <Button
                      key={option.value}
                      variant={sortBy === option.value ? "default" : "outline"}
                      size="sm"
                      onClick={() => {
                        setSortBy(option.value);
                        setPagination(prev => ({ ...prev, page: 1 }));
                      }}
                      className="gap-1"
                    >
                      <option.icon className="w-3 h-3" />
                      {option.label}
                    </Button>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Location Status Banner */}
      {locationPermission === "denied" && !debouncedSearch && (
        <div className="bg-yellow-50 dark:bg-yellow-950/20 border-b border-yellow-200 py-3">
          <div className="container mx-auto px-4 flex items-center justify-between flex-wrap gap-2">
            <div className="flex items-center gap-2 text-sm text-yellow-700 dark:text-yellow-400">
              <AlertCircle className="w-4 h-4" />
              <span>Location access blocked. Showing jobs based on your profile city.</span>
            </div>
            <Button size="sm" variant="outline" onClick={getUserLocation}>
              <Navigation className="w-3 h-3 mr-1" />
              Enable Location
            </Button>
          </div>
        </div>
      )}

      {/* Applied Filters Display */}
      {filtersApplied && (filtersApplied.search || filtersApplied.location) && (
        <div className="container mx-auto px-4 py-3">
          <div className="flex flex-wrap items-center gap-2 text-sm">
            <span className="text-muted-foreground">Active filters:</span>
            {filtersApplied.search && (
              <Badge variant="secondary" className="gap-1">
                Search: "{filtersApplied.search}"
              </Badge>
            )}
            {filtersApplied.location && (
              <Badge variant="secondary" className="gap-1">
                <Navigation className="w-3 h-3" />
                Within {filtersApplied.location.radius} km of your location
              </Badge>
            )}
          </div>
        </div>
      )}

      {/* Results */}
      <div className="container mx-auto px-4 py-8">
        {/* Results Info */}
        <div className="flex justify-between items-center mb-6 flex-wrap gap-4">
          <p className="text-sm text-muted-foreground">
            {loading ? "Loading..." : `Found ${pagination.total} job${pagination.total !== 1 ? "s" : ""}`}
          </p>
          {!loading && jobs.length > 0 && (
            <p className="text-sm text-muted-foreground">
              Page {pagination.page} of {pagination.totalPages}
            </p>
          )}
        </div>

        {/* Loading State */}
        {loading && (
          <div className="flex flex-col items-center justify-center py-12">
            <Loader2 className="w-8 h-8 animate-spin text-primary mb-4" />
            <p className="text-muted-foreground">Finding the best jobs near you...</p>
          </div>
        )}

        {/* Error State */}
        {error && !loading && (
          <div className="text-center py-12">
            <Building2 className="w-16 h-16 text-destructive mx-auto mb-4" />
            <h3 className="text-lg font-semibold mb-2">Failed to Load Jobs</h3>
            <p className="text-muted-foreground mb-4">{error}</p>
            <Button onClick={fetchJobs}>Try Again</Button>
          </div>
        )}

        {/* Job Cards */}
        {!loading && !error && (
          <>
            <div className="space-y-4">
              {jobs.map((job, index) => (
                <div
                  key={job.id}
                  className="bg-white dark:bg-gray-800 rounded-xl border border-gray-200 dark:border-gray-700 p-5 hover:shadow-lg transition-all group"
                >
                  <div className="flex flex-col md:flex-row md:items-start justify-between gap-4">
                    {/* Left Section */}
                    <div className="flex gap-4 flex-1">
                      <div className="w-12 h-12 rounded-xl bg-gradient-primary flex items-center justify-center text-white font-bold text-lg flex-shrink-0">
                        {job.logo}
                      </div>
                      
                      <div className="flex-1">
                        <div className="flex items-center gap-2 flex-wrap mb-1">
                          <h3 className="font-semibold text-lg group-hover:text-primary transition-colors">
                            {job.title}
                          </h3>
                          {job.matchScore >= 85 && (
                            <Badge variant="default" className="bg-green-500 text-white">
                              <Star className="w-3 h-3 mr-1 fill-current" />
                              Top Match
                            </Badge>
                          )}
                          {job.isRemote && (
                            <Badge variant="outline" className="border-green-500 text-green-600">
                              🌍 Remote
                            </Badge>
                          )}
                        </div>
                        
                        <p className="text-sm text-muted-foreground mb-2">{job.company}</p>
                        
                        <div className="flex flex-wrap items-center gap-3 text-xs text-muted-foreground mb-2">
                          <span className="flex items-center gap-1">
                            <MapPin className="w-3 h-3" />
                            {job.city}, {job.country}
                          </span>
                          {job.distance && (
                            <span className="flex items-center gap-1 text-primary font-medium">
                              <Navigation className="w-3 h-3" />
                              {job.distanceText}
                            </span>
                          )}
                          <span className="flex items-center gap-1">
                            <Briefcase className="w-3 h-3" />
                            {job.type}
                          </span>
                          <span className="flex items-center gap-1">
                            <Clock className="w-3 h-3" />
                            {job.postedRelative}
                          </span>
                          <span className="font-medium text-foreground">💰 {job.salary}</span>
                        </div>
                        
                        {job.skills && job.skills.length > 0 && (
                          <div className="flex flex-wrap gap-1 mt-2">
                            {job.skills.slice(0, 4).map((skill, idx) => (
                              <Badge key={idx} variant="secondary" className="text-xs">
                                {skill}
                              </Badge>
                            ))}
                          </div>
                        )}
                      </div>
                    </div>
                    
                    {/* Right Section */}
                    <div className="flex flex-col items-end gap-3">
                      <div className="text-center">
                        <div className="text-2xl font-bold text-accent">{job.matchScore}%</div>
                        <p className="text-xs text-muted-foreground">match</p>
                      </div>
                      <div className="flex gap-2">
                        <Button
                          size="sm"
                          className="bg-gradient-primary"
                          onClick={() => applyToJob(job)}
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
                                savedJobs.includes(job.id) ? "fill-red-500 text-red-500" : ""
                              }`}
                            />
                          )}
                        </Button>
                      </div>
                    </div>
                  </div>
                </div>
              ))}
            </div>

            {/* No Results */}
            {jobs.length === 0 && (
              <div className="text-center py-12">
                <Globe className="w-16 h-16 text-muted-foreground mx-auto mb-4" />
                <h3 className="text-lg font-semibold mb-2">No jobs found</h3>
                <p className="text-muted-foreground">
                  Try adjusting your search, increasing the radius, or clearing filters
                </p>
                <Button variant="outline" className="mt-4" onClick={() => setSearchTerm("")}>
                  Clear Search
                </Button>
              </div>
            )}

            {/* Pagination */}
            {pagination.totalPages > 1 && (
              <div className="flex justify-center gap-2 mt-8">
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => setPagination(prev => ({ ...prev, page: prev.page - 1 }))}
                  disabled={pagination.page === 1}
                >
                  Previous
                </Button>
                <span className="flex items-center px-4 text-sm">
                  Page {pagination.page} of {pagination.totalPages}
                </span>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => setPagination(prev => ({ ...prev, page: prev.page + 1 }))}
                  disabled={pagination.page === pagination.totalPages}
                >
                  Next
                </Button>
              </div>
            )}
          </>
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
          onApply={() => applyToJob(selectedJob)}
        />
      )}
    </div>
  );
};

export default JobsByCityPage;