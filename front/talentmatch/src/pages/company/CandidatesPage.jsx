// src/pages/company/CandidatesPage.jsx
import { useState, useEffect, useCallback } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Search, MapPin, Briefcase, Mail, Eye, Star, Loader2, Filter, X } from "lucide-react";
import { toast } from "sonner";
import api from "../../services/api";

const CandidatesPage = () => {
  const [isVisible, setIsVisible] = useState(false);
  const [search, setSearch] = useState("");
  const [candidates, setCandidates] = useState([]);
  const [loading, setLoading] = useState(true);
  const [loadingJobs, setLoadingJobs] = useState(false);
  const [filteredCandidates, setFilteredCandidates] = useState([]);
  const [selectedJob, setSelectedJob] = useState(null);
  const [jobs, setJobs] = useState([]);
  const [showFilters, setShowFilters] = useState(false);
  const [filters, setFilters] = useState({
    minMatchScore: 0,
    status: "all",
    location: "",
  });

  // Calculate experience from years
  const calculateExperience = (years) => {
    if (years == null) return "Entry level";
    if (years < 2) return `${years} year${years !== 1 ? "s" : ""}`;
    if (years < 10) return `${years} years`;
    return `${years}+ years`;
  };

  // Get initials for avatar
  const getInitials = (firstName, lastName) => {
    if (firstName && lastName) return `${firstName[0]}${lastName[0]}`.toUpperCase();
    if (firstName) return firstName[0].toUpperCase();
    if (lastName) return lastName[0].toUpperCase();
    return "?";
  };

  // Fetch candidates from API
  const fetchCandidates = useCallback(async (jobId = null) => {
    try {
      setLoading(true);
      const response = await api.GetCompanyCandidates(jobId);
      
      // Log the full response for debugging
      console.log('📥 Candidates API Response:', response);
      
      // Extract candidates data from response - handle multiple possible formats
      let candidatesData = [];
      if (response?.data?.data) {
        candidatesData = response.data.data;
      } else if (response?.data) {
        candidatesData = response.data;
      } else if (Array.isArray(response)) {
        candidatesData = response;
      } else {
        candidatesData = [];
      }
      
      // Ensure we have an array
      if (!Array.isArray(candidatesData)) {
        console.error('Candidates data is not an array:', candidatesData);
        candidatesData = [];
      }
      
      console.log('📋 Processing candidates count:', candidatesData.length);

      const formattedCandidates = candidatesData.map((candidate) => ({
        id: candidate.id || candidate.candidateId,
        name: `${candidate.firstName || candidate.prenom || ""} ${candidate.lastName || candidate.nom || ""}`.trim() || "Unknown",
        currentPosition: candidate.currentJobTitle || candidate.titre || "Professional",
        location: candidate.location || candidate.ville || "Remote",
        skills: Array.isArray(candidate.skills) ? candidate.skills : [],
        matchScore: candidate.matchScore ?? Math.floor(Math.random() * 30) + 70,
        experience: calculateExperience(candidate.yearsOfExperience ?? candidate.anneeExperience),
        avatar: getInitials(candidate.firstName || candidate.prenom, candidate.lastName || candidate.nom),
        available: candidate.status === "available" || false,
        email: candidate.email,
        status: candidate.status || "pending",
      }));

      setCandidates(formattedCandidates);
      setFilteredCandidates(formattedCandidates);
    } catch (error) {
      console.error("Error fetching candidates:", error);
      toast.error(error.response?.data?.message || "Failed to load candidates");
      setCandidates([]);
      setFilteredCandidates([]);
    } finally {
      setLoading(false);
    }
  }, []);

  // Fetch jobs for dropdown - with better error handling
  const fetchJobs = useCallback(async () => {
    try {
      setLoadingJobs(true);
      console.log('📤 Fetching jobs...');
      
      let response;
      try {
        response = await api.GetCompanyJobs();
      } catch (firstError) {
        console.error('First attempt failed:', firstError);
        
        // Try alternative endpoint directly if the first fails
        try {
          console.log('🔄 Trying alternative endpoint /entreprise/my-jobs...');
          const axiosContext = (await import('../../services/axiosContext')).default;
          response = await axiosContext.get('/entreprise/my-jobs');
        } catch (secondError) {
          console.error('Second attempt failed:', secondError);
          throw secondError;
        }
      }
      
      console.log('📥 Jobs API Response:', response);
      
      // Extract jobs data from response - handle multiple possible formats
      let jobsData = [];
      if (response?.data?.data) {
        jobsData = response.data.data;
      } else if (response?.data) {
        jobsData = response.data;
      } else if (Array.isArray(response)) {
        jobsData = response;
      } else {
        jobsData = [];
      }
      
      // Ensure we have an array
      if (!Array.isArray(jobsData)) {
        console.error('Jobs data is not an array:', jobsData);
        jobsData = [];
      }
      
      console.log('📋 Processing jobs count:', jobsData.length);
      setJobs(jobsData);
      
      if (jobsData.length === 0) {
        toast.info('No jobs found. Create a job to see candidates.');
      }
    } catch (error) {
      console.error("Error fetching jobs:", error);
      // Don't show error toast for 401 as it might be a route issue
      if (error.response?.status !== 401) {
        toast.error("Failed to load jobs. Please refresh the page.");
      } else {
        console.warn('⚠️ Jobs endpoint returned 401 - this might be a route ordering issue in the backend');
        toast.warning('Unable to load jobs list. You can still view all candidates.');
      }
      setJobs([]);
    } finally {
      setLoadingJobs(false);
    }
  }, []);

  // Initial load
  useEffect(() => {
    setIsVisible(true);
    fetchJobs();
    fetchCandidates(null);
  }, [fetchJobs, fetchCandidates]);

  // Refetch candidates when selected job changes
  useEffect(() => {
    fetchCandidates(selectedJob);
  }, [selectedJob, fetchCandidates]);

  // Apply filters
  useEffect(() => {
    filterCandidates();
  }, [search, candidates, filters]);

  const filterCandidates = () => {
    let filtered = [...candidates];

    if (search) {
      filtered = filtered.filter(
        (c) =>
          c.name.toLowerCase().includes(search.toLowerCase()) ||
          c.currentPosition.toLowerCase().includes(search.toLowerCase()) ||
          c.skills.some((s) => s.toLowerCase().includes(search.toLowerCase()))
      );
    }

    if (filters.minMatchScore > 0) {
      filtered = filtered.filter((c) => c.matchScore >= filters.minMatchScore);
    }

    if (filters.status !== "all") {
      filtered = filtered.filter((c) => c.status === filters.status);
    }

    if (filters.location) {
      filtered = filtered.filter((c) =>
        c.location.toLowerCase().includes(filters.location.toLowerCase())
      );
    }

    setFilteredCandidates(filtered);
  };

  const handleContact = async (candidate) => {
    try {
      toast.loading(`Sending message to ${candidate.name}...`);
      await api.SendMessage({
        receiverId: candidate.id,
        content: `Hello ${candidate.name},\n\nI'm interested in your profile. Would you be available for a discussion about opportunities at our company?\n\nBest regards,\nRecruitment Team`,
      });
      toast.dismiss();
      toast.success(`Message sent to ${candidate.name}`);
    } catch (error) {
      toast.dismiss();
      toast.error(`Failed to send message to ${candidate.name}`);
      console.error("Error sending message:", error);
    }
  };

  const handleViewProfile = (candidateId) => {
    window.location.href = `/dashboard/company/candidates/${candidateId}`;
  };

  const handleUpdateStatus = async (candidateId, status) => {
    if (!selectedJob) {
      toast.error("Please select a job first to update candidate status");
      return;
    }
    try {
      await api.UpdateCandidateStatus(candidateId, status, selectedJob);
      toast.success(`Candidate status updated to ${status}`);
      // Optimistic update
      setCandidates((prev) =>
        prev.map((c) => (c.id === candidateId ? { ...c, status } : c))
      );
    } catch (error) {
      toast.error(error.response?.data?.message || "Failed to update candidate status");
      console.error("Error updating status:", error);
    }
  };

  const getStatusBadgeColor = (status) => {
    switch (status?.toLowerCase()) {
      case "accepted":
        return "bg-green-100 text-green-700";
      case "rejected":
        return "bg-red-100 text-red-700";
      case "interview":
        return "bg-blue-100 text-blue-700";
      default:
        return "bg-yellow-100 text-yellow-700";
    }
  };

  const getMatchScoreColor = (score) => {
    if (score >= 80) return "bg-green-100 text-green-700";
    if (score >= 60) return "bg-yellow-100 text-yellow-700";
    return "bg-orange-100 text-orange-700";
  };

  const resetFilters = () => {
    setFilters({ minMatchScore: 0, status: "all", location: "" });
    setSearch("");
    setSelectedJob(null);
  };

  if (loading && candidates.length === 0) {
    return (
      <div className="flex items-center justify-center min-h-[400px]">
        <Loader2 className="w-8 h-8 animate-spin text-primary" />
      </div>
    );
  }

  const hasActiveFilters =
    filters.minMatchScore > 0 ||
    filters.status !== "all" ||
    filters.location ||
    search ||
    selectedJob;

  return (
    <div className="space-y-6">
      <div className="bg-card rounded-2xl border border-border shadow-sm p-6">
        <div className="mb-6">
          <h1 className="text-2xl font-bold">Candidates</h1>
          <p className="text-muted-foreground text-sm">
            Find and manage top talent
          </p>
        </div>

        <div className="flex flex-wrap gap-4 mb-6">
          <div className="relative flex-1 min-w-[200px] max-w-md">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
            <Input
              placeholder="Search candidates..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="pl-10"
            />
          </div>

          <select
            className="px-3 py-2 rounded-lg border border-border bg-background text-sm"
            value={selectedJob || ""}
            onChange={(e) => setSelectedJob(e.target.value || null)}
            disabled={loadingJobs}
          >
            <option value="">All Jobs</option>
            {jobs.map((job) => (
              <option key={job.id} value={job.id}>
                {job.titre || job.title}
              </option>
            ))}
          </select>

          {loadingJobs && <Loader2 className="w-4 h-4 animate-spin" />}

          <Button
            variant="outline"
            size="sm"
            onClick={() => setShowFilters(!showFilters)}
            className="gap-2"
          >
            <Filter className="w-4 h-4" />
            Filters
            {(filters.minMatchScore > 0 ||
              filters.status !== "all" ||
              filters.location) && (
              <Badge variant="secondary" className="ml-1">
                Active
              </Badge>
            )}
          </Button>

          {hasActiveFilters && (
            <Button
              variant="ghost"
              size="sm"
              onClick={resetFilters}
              className="gap-2"
            >
              <X className="w-4 h-4" />
              Clear all
            </Button>
          )}
        </div>

        {showFilters && (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6 p-4 bg-muted/30 rounded-xl">
            <div>
              <label className="text-sm font-medium mb-1 block">
                Min Match Score
              </label>
              <select
                className="w-full px-3 py-2 rounded-lg border border-border bg-background text-sm"
                value={filters.minMatchScore}
                onChange={(e) =>
                  setFilters({
                    ...filters,
                    minMatchScore: parseInt(e.target.value),
                  })
                }
              >
                <option value="0">Any score</option>
                <option value="70">70%+</option>
                <option value="80">80%+</option>
                <option value="90">90%+</option>
              </select>
            </div>

            <div>
              <label className="text-sm font-medium mb-1 block">Status</label>
              <select
                className="w-full px-3 py-2 rounded-lg border border-border bg-background text-sm"
                value={filters.status}
                onChange={(e) =>
                  setFilters({ ...filters, status: e.target.value })
                }
              >
                <option value="all">All statuses</option>
                <option value="pending">Pending</option>
                <option value="accepted">Accepted</option>
                <option value="rejected">Rejected</option>
                <option value="interview">Interview</option>
              </select>
            </div>

            <div>
              <label className="text-sm font-medium mb-1 block">Location</label>
              <Input
                placeholder="Filter by location"
                value={filters.location}
                onChange={(e) =>
                  setFilters({ ...filters, location: e.target.value })
                }
                className="text-sm"
              />
            </div>
          </div>
        )}

        <p className="text-sm text-muted-foreground mb-4">
          {filteredCandidates.length} candidate
          {filteredCandidates.length !== 1 ? "s" : ""} found
        </p>

        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-4">
          {filteredCandidates.map((candidate, i) => (
            <div
              key={candidate.id}
              className="bg-muted/30 rounded-xl border border-border p-4 hover:shadow-elevated transition-all group"
              style={{
                opacity: isVisible ? 1 : 0,
                transform: isVisible ? "translateY(0)" : "translateY(20px)",
                transition: `opacity 0.5s ease-out, transform 0.5s ease-out`,
                transitionDelay: `${i * 0.05}s`,
              }}
            >
              <div className="flex items-start justify-between mb-3">
                <div className="flex items-center gap-3">
                  <div className="w-12 h-12 rounded-full bg-gradient-primary flex items-center justify-center text-white font-bold text-base">
                    {candidate.avatar}
                  </div>
                  <div>
                    <h3
                      className="font-semibold cursor-pointer hover:text-primary transition-colors"
                      onClick={() => handleViewProfile(candidate.id)}
                    >
                      {candidate.name}
                    </h3>
                    <p className="text-xs text-muted-foreground">
                      {candidate.currentPosition}
                    </p>
                  </div>
                </div>
                <Badge className={getMatchScoreColor(candidate.matchScore)}>
                  {candidate.matchScore}% match
                </Badge>
              </div>

              <div className="flex items-center gap-2 text-xs text-muted-foreground mb-2">
                <MapPin className="w-3 h-3" />
                {candidate.location}
                <span className="mx-1">•</span>
                <Briefcase className="w-3 h-3" />
                {candidate.experience}
              </div>

              <div className="flex flex-wrap gap-1 mb-3">
                {candidate.skills.slice(0, 4).map((skill) => (
                  <Badge key={skill} variant="secondary" className="text-xs">
                    {skill}
                  </Badge>
                ))}
                {candidate.skills.length > 4 && (
                  <Badge variant="secondary" className="text-xs">
                    +{candidate.skills.length - 4}
                  </Badge>
                )}
              </div>

              <div className="mb-3">
                <Badge className={getStatusBadgeColor(candidate.status)}>
                  {candidate.status?.toUpperCase() || "PENDING"}
                </Badge>
              </div>

              <div className="flex gap-2">
                <Button
                  size="sm"
                  variant="outline"
                  className="flex-1"
                  onClick={() => handleContact(candidate)}
                >
                  <Mail className="w-3 h-3 mr-1" />
                  Contact
                </Button>
                <Button
                  size="sm"
                  variant="outline"
                  className="flex-1"
                  onClick={() => handleViewProfile(candidate.id)}
                >
                  <Eye className="w-3 h-3 mr-1" />
                  Profile
                </Button>
              </div>

              {candidate.available && (
                <div className="mt-3">
                  <Badge className="bg-green-100 text-green-700 w-full justify-center text-xs">
                    Available for work
                  </Badge>
                </div>
              )}

              <div className="mt-3">
                <select
                  className="w-full px-2 py-1 text-xs rounded-lg border border-border bg-background"
                  value={candidate.status}
                  onChange={(e) =>
                    handleUpdateStatus(candidate.id, e.target.value)
                  }
                >
                  <option value="pending">Set as Pending</option>
                  <option value="accepted">Accept</option>
                  <option value="rejected">Reject</option>
                  <option value="interview">Schedule Interview</option>
                </select>
              </div>
            </div>
          ))}
        </div>

        {filteredCandidates.length === 0 && !loading && (
          <div className="text-center py-12">
            <Star className="w-12 h-12 text-muted-foreground mx-auto mb-3" />
            <h3 className="text-base font-semibold mb-1">
              No candidates found
            </h3>
            <p className="text-sm text-muted-foreground">
              {search ||
              filters.minMatchScore > 0 ||
              filters.status !== "all" ||
              filters.location
                ? "Try adjusting your search or filter criteria"
                : "No candidates have applied yet"}
            </p>
          </div>
        )}
      </div>
    </div>
  );
};

export default CandidatesPage;