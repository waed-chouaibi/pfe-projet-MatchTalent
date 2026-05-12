// src/pages/CompanyDetailPage.jsx - WITH FIXED APPLY LOGIC
import { useState, useEffect } from "react";
import { useParams, Link, useNavigate } from "react-router-dom";
import { Button } from "@/components/ui/button";
import {
  MapPin,
  Users,
  Briefcase,
  Star,
  Mail,
  Globe,
  Calendar,
  Heart,
  Share2,
  Building2,
  Award,
  Clock,
  TrendingUp,
  ExternalLink,
  CheckCircle2,
  ArrowLeft,
  Loader2,
} from "lucide-react";
import { toast } from "sonner";
import API from "@/services/api";
import { useAuth } from "@/context/AuthContext";

const CompanyDetailPage = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { isAuthenticated, user, isCompany } = useAuth();
  const [company, setCompany] = useState(null);
  const [jobs, setJobs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [jobsLoading, setJobsLoading] = useState(true);
  const [isFollowing, setIsFollowing] = useState(false);
  const [error, setError] = useState(null);

  useEffect(() => {
    if (id) {
      loadCompanyDetails();
      loadCompanyJobs();
    }
  }, [id]);

  const loadCompanyDetails = async () => {
    setLoading(true);
    setError(null);
    
    try {
      const response = await API.GetCompanyById(id);
      
      let companyData = null;
      
      if (response.data?.success && response.data?.data) {
        companyData = response.data.data;
      } else if (response.data?.entreprise) {
        companyData = response.data.entreprise;
      } else if (response.data) {
        companyData = response.data;
      }
      
      if (!companyData) {
        throw new Error("Invalid response format");
      }
      
      setCompany(companyData);
      
      const followedCompanies = JSON.parse(localStorage.getItem("followedCompanies") || "[]");
      setIsFollowing(followedCompanies.includes(parseInt(id)));
      
    } catch (error) {
      console.error("Error loading company:", error);
      setError(error.message || "Failed to load company details");
      toast.error("Could not load company information");
      
      if (error.response?.status === 404) {
        navigate("/companies");
      }
    } finally {
      setLoading(false);
    }
  };

  const loadCompanyJobs = async () => {
    setJobsLoading(true);
    
    try {
      const response = await API.GetJobsByCompany(id);
      
      let jobsData = [];
      
      if (response.data?.success && response.data?.data) {
        jobsData = response.data.data;
      } else if (Array.isArray(response.data)) {
        jobsData = response.data;
      } else if (response.data?.jobs) {
        jobsData = response.data.jobs;
      }
      
      setJobs(jobsData);
      
    } catch (error) {
      console.error("Error loading jobs:", error);
      setJobs([]);
    } finally {
      setJobsLoading(false);
    }
  };

  // ✅ FIXED: Proper apply logic - only candidates can apply
  const handleApply = (job) => {
    // Check if user is logged in
    if (!isAuthenticated) {
      toast.error("Please login to apply for jobs");
      navigate("/login", { state: { from: `/company/${id}` } });
      return;
    }
    
    // ✅ CRITICAL FIX: Companies cannot apply to jobs
    if (isCompany) {
      toast.error("Companies cannot apply for jobs. Please switch to a candidate account.");
      return;
    }
    
    // ✅ FIXED: Navigate to job detail page instead of non-existent apply page
    // The apply button will be on the job detail page
    navigate(`/jobs/${job.id}`);
  };

  const handleFollowCompany = () => {
    if (!isAuthenticated) {
      toast.error("Please login to follow companies");
      navigate("/login");
      return;
    }
    
    const followedCompanies = JSON.parse(localStorage.getItem("followedCompanies") || "[]");
    
    if (isFollowing) {
      const updated = followedCompanies.filter((cid) => cid !== company.id);
      localStorage.setItem("followedCompanies", JSON.stringify(updated));
      setIsFollowing(false);
      toast.success(`Unfollowed ${company.name}`);
    } else {
      followedCompanies.push(company.id);
      localStorage.setItem("followedCompanies", JSON.stringify(followedCompanies));
      setIsFollowing(true);
      toast.success(`Now following ${company.name}`);
    }
  };

  const handleShare = async () => {
    try {
      await navigator.clipboard.writeText(window.location.href);
      toast.success("Link copied to clipboard!");
    } catch (error) {
      toast.error("Failed to copy link");
    }
  };

  // ─── Loading Skeleton ────────────────────────────────────────────────────────
  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 dark:bg-gray-950">
        <div className="pt-20">
          <div className="bg-white dark:bg-gray-900 border-b border-gray-200 dark:border-gray-800">
            <div className="h-0.5 bg-gradient-to-r from-[#48a3e0] to-[#ff3c00]" />
            <div className="max-w-6xl mx-auto px-4 sm:px-6 py-8 md:py-12">
              <div className="flex items-center justify-center py-20">
                <Loader2 className="w-8 h-8 animate-spin text-[#48a3e0]" />
              </div>
            </div>
          </div>
        </div>
      </div>
    );
  }

  // ─── Error State ─────────────────────────────────────────────────────────────
  if (error) {
    return (
      <div className="min-h-screen bg-gray-50 dark:bg-gray-950 flex items-center justify-center pt-20 px-4">
        <div className="max-w-sm w-full text-center">
          <div className="w-16 h-16 mx-auto mb-5 rounded-2xl bg-gradient-to-br from-red-100 to-red-200 dark:from-red-900/20 dark:to-red-800/20 flex items-center justify-center">
            <Building2 className="w-7 h-7 text-red-400" />
          </div>
          <h1 className="text-xl font-bold text-gray-900 dark:text-white mb-2">
            Unable to Load Company
          </h1>
          <p className="text-sm text-gray-500 dark:text-gray-400 mb-6">
            {error}
          </p>
          <div className="flex gap-3 justify-center">
            <Button
              onClick={() => window.location.reload()}
              variant="outline"
              className="border-[#48a3e0]/50 text-[#48a3e0] hover:bg-[#48a3e0]/5"
            >
              Try Again
            </Button>
            <Button
              asChild
              className="bg-[#48a3e0] hover:bg-[#3a8fcc] text-white"
            >
              <Link to="/companies">Browse Companies</Link>
            </Button>
          </div>
        </div>
      </div>
    );
  }

  if (!company) {
    return null;
  }

  // ─── Main ────────────────────────────────────────────────────────────────────
  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-950">

      {/* ── HERO ──────────────────────────────────────────────────────────────── */}
      <div className="bg-white dark:bg-gray-900 border-b border-gray-200 dark:border-gray-800 pt-20">
        <div className="h-0.5 bg-gradient-to-r from-[#48a3e0] via-[#48a3e0]/50 to-[#ff3c00]" />

        <div className="max-w-6xl mx-auto px-4 sm:px-6 py-8 md:py-12">

          <Link
            to="/companies"
            className="inline-flex items-center gap-1.5 text-xs text-gray-400 hover:text-gray-700 dark:hover:text-gray-200 mb-7 transition-colors duration-150 group"
          >
            <ArrowLeft className="w-3.5 h-3.5 group-hover:-translate-x-0.5 transition-transform duration-150" />
            All Companies
          </Link>

          <div className="flex flex-col sm:flex-row items-start gap-5 md:gap-6">

            <div className="flex-shrink-0 w-[72px] h-[72px] md:w-20 md:h-20 rounded-2xl bg-gradient-to-br from-[#48a3e0] to-[#3a8fcc] flex items-center justify-center text-white text-xl md:text-2xl font-bold shadow-lg shadow-[#48a3e0]/20 select-none">
              {company.logo || company.name?.slice(0, 2).toUpperCase()}
            </div>

            <div className="flex-1 min-w-0">
              <div className="flex flex-wrap items-center gap-2 mb-2">
                <h1 className="text-xl md:text-2xl font-bold text-gray-900 dark:text-white leading-snug">
                  {company.name}
                </h1>
                <span className="inline-flex items-center gap-1 text-xs font-medium text-emerald-600 bg-emerald-50 dark:bg-emerald-950/40 dark:text-emerald-400 border border-emerald-200 dark:border-emerald-800/50 px-2 py-0.5 rounded-full flex-shrink-0">
                  <CheckCircle2 className="w-3 h-3" />
                  Verified
                </span>
              </div>

              <div className="flex flex-wrap items-center gap-x-4 gap-y-1.5 text-sm text-gray-500 dark:text-gray-400 mb-3">
                <span className="font-semibold text-[#48a3e0] text-xs">
                  {company.industry || "Technology"}
                </span>
                <span className="flex items-center gap-1 text-xs">
                  <MapPin className="w-3.5 h-3.5 flex-shrink-0" />
                  {company.location || "Remote"}
                </span>
                <span className="flex items-center gap-1 text-xs">
                  <Users className="w-3.5 h-3.5 flex-shrink-0" />
                  {company.size || "50-200 employees"}
                </span>
                <span className="flex items-center gap-1 text-xs">
                  <Star className="w-3.5 h-3.5 fill-amber-400 text-amber-400 flex-shrink-0" />
                  <span className="font-semibold text-gray-700 dark:text-gray-300">
                    {company.rating || "4.5"}
                  </span>
                  <span className="text-gray-400">(124 reviews)</span>
                </span>
              </div>

              <p className="text-sm text-gray-600 dark:text-gray-400 leading-relaxed line-clamp-2 max-w-2xl">
                {company.description ||
                  `${company.name} is a leading company in the ${company.industry || "technology"} industry.`}
              </p>
            </div>

            <div className="flex items-center gap-2 flex-shrink-0 self-start">
              <Button
                onClick={handleFollowCompany}
                size="sm"
                variant={isFollowing ? "outline" : "default"}
                className={
                  isFollowing
                    ? "h-8 text-xs border-[#48a3e0]/40 text-[#48a3e0] hover:bg-[#48a3e0]/5 transition-all duration-200"
                    : "h-8 text-xs bg-[#48a3e0] hover:bg-[#3a8fcc] text-white shadow-sm shadow-[#48a3e0]/20 transition-all duration-200"
                }
              >
                <Heart
                  className={`w-3.5 h-3.5 mr-1.5 ${isFollowing ? "fill-[#48a3e0]" : ""}`}
                />
                {isFollowing ? "Following" : "Follow"}
              </Button>
              <Button
                variant="outline"
                size="icon"
                onClick={handleShare}
                title="Share"
                className="h-8 w-8 border-gray-200 dark:border-gray-700 hover:border-gray-400 text-gray-500 transition-colors duration-200"
              >
                <Share2 className="w-3.5 h-3.5" />
              </Button>
            </div>
          </div>

          {/* Stats strip */}
          <div className="mt-8 pt-6 border-t border-gray-100 dark:border-gray-800 grid grid-cols-2 sm:grid-cols-4 gap-4">
            {[
              { label: "Founded",    value: company.foundedYear || "2018",                   color: "text-[#48a3e0]"                             },
              { label: "Employees",  value: company.size?.split(" ")[0] || "100+",            color: "text-[#ff3c00]"                             },
              { label: "Open Roles", value: jobs.length,                                      color: "text-violet-600 dark:text-violet-400"       },
              { label: "Rating",     value: company.rating || "4.5",                          color: "text-emerald-600 dark:text-emerald-400"     },
            ].map(({ label, value, color }) => (
              <div key={label} className="text-center">
                <div className={`text-xl md:text-2xl font-bold ${color}`}>{value}</div>
                <div className="text-xs text-gray-400 dark:text-gray-500 mt-0.5">{label}</div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* ── BODY ──────────────────────────────────────────────────────────────── */}
      <div className="max-w-6xl mx-auto px-4 sm:px-6 py-8 md:py-10">
        <div className="grid lg:grid-cols-3 gap-6">

          {/* Left column */}
          <div className="lg:col-span-2 space-y-6">

            {/* About */}
            <div className="bg-white dark:bg-gray-900 rounded-2xl border border-gray-200 dark:border-gray-800 p-6 md:p-8 hover:shadow-sm transition-shadow duration-200">
              <h2 className="text-base font-semibold text-gray-900 dark:text-white mb-3">
                About {company.name}
              </h2>
              <p className="text-sm text-gray-600 dark:text-gray-400 leading-relaxed">
                {company.description ||
                  `${company.name} is a leading company in the ${company.industry || "technology"} industry.`}
              </p>
            </div>

            {/* Open Positions */}
            <div className="bg-white dark:bg-gray-900 rounded-2xl border border-gray-200 dark:border-gray-800 p-6 md:p-8">
              <div className="flex items-center justify-between mb-5">
                <h2 className="text-base font-semibold text-gray-900 dark:text-white">
                  Open Positions
                </h2>
                <span className="text-xs font-medium bg-[#48a3e0]/8 text-[#48a3e0] border border-[#48a3e0]/20 px-2.5 py-1 rounded-full">
                  {jobsLoading ? "Loading..." : `${jobs.length} ${jobs.length === 1 ? "position" : "positions"}`}
                </span>
              </div>

              {jobsLoading ? (
                <div className="space-y-3">
                  {[1, 2, 3].map((i) => (
                    <div key={i} className="animate-pulse">
                      <div className="h-24 bg-gray-100 dark:bg-gray-800 rounded-xl" />
                    </div>
                  ))}
                </div>
              ) : jobs.length === 0 ? (
                <div className="text-center py-12">
                  <div className="w-12 h-12 mx-auto mb-4 rounded-xl bg-gray-100 dark:bg-gray-800 flex items-center justify-center">
                    <Briefcase className="w-5 h-5 text-gray-400" />
                  </div>
                  <p className="text-sm font-medium text-gray-600 dark:text-gray-300 mb-1">
                    No open positions right now
                  </p>
                  <p className="text-xs text-gray-400">
                    Check back later for opportunities at {company.name}
                  </p>
                </div>
              ) : (
                <div className="space-y-3">
                  {jobs.map((job) => (
                    <div
                      key={job.id}
                      className="group relative flex flex-col sm:flex-row sm:items-center justify-between gap-4 p-4 rounded-xl border border-gray-200 dark:border-gray-800 hover:border-[#48a3e0]/40 hover:bg-blue-50/30 dark:hover:bg-[#48a3e0]/5 transition-all duration-200 hover:shadow-sm"
                    >
                      <div className="absolute left-0 top-3 bottom-3 w-0.5 rounded-r-full bg-[#48a3e0] opacity-0 group-hover:opacity-100 transition-opacity duration-200" />

                      <div className="flex-1 min-w-0 pl-1.5">
                        <div className="flex flex-wrap items-start justify-between gap-2 mb-2">
                          <h3 className="text-sm font-semibold text-gray-900 dark:text-white group-hover:text-[#48a3e0] transition-colors duration-150">
                            {job.titre || job.title}
                          </h3>
                          <span className="inline-flex items-center gap-1 text-xs text-gray-400">
                            <Clock className="w-3 h-3" />
                            {job.created_at ? new Date(job.created_at).toLocaleDateString() : "Recently"}
                          </span>
                        </div>

                        <div className="flex flex-wrap items-center gap-3 text-xs text-gray-500 dark:text-gray-400 mb-2">
                          <span className="flex items-center gap-1">
                            <MapPin className="w-3 h-3 flex-shrink-0" />
                            {job.ville || "Remote"}
                          </span>
                          <span className="flex items-center gap-1">
                            <Briefcase className="w-3 h-3 flex-shrink-0" />
                            {job.typeContrat || "Full-time"}
                          </span>
                          {job.salaireMin && job.salaireMax && (
                            <span className="flex items-center gap-1 font-medium text-emerald-600 dark:text-emerald-400">
                              <TrendingUp className="w-3 h-3 flex-shrink-0" />
                              {job.salaireMin.toLocaleString()} - {job.salaireMax.toLocaleString()} €/year
                            </span>
                          )}
                        </div>

                        <p className="text-xs text-gray-500 dark:text-gray-400 line-clamp-1">
                          {job.description?.substring(0, 100) || `Join our team as a ${job.titre}.`}
                        </p>
                      </div>

                      {/* ✅ FIXED: Different button for candidates vs companies */}
                      {isCompany ? (
                        // ✅ Company viewing their own job - show "Edit Job" or "View Applicants"
                        <Button
                          onClick={() => navigate(`/company/jobs/${job.id}/applicants`)}
                          size="sm"
                          variant="outline"
                          className="flex-shrink-0 h-8 text-xs border-[#48a3e0] text-[#48a3e0] hover:bg-[#48a3e0]/5 transition-all duration-200"
                        >
                          View Applicants
                          <Users className="w-3 h-3 ml-1.5" />
                        </Button>
                      ) : (
                        // ✅ Candidate viewing job - show "View Details" (Apply button inside)
                        <Button
                          onClick={() => handleApply(job)}
                          size="sm"
                          className="flex-shrink-0 h-8 text-xs bg-[#48a3e0] hover:bg-[#3a8fcc] text-white shadow-sm transition-all duration-200 hover:shadow-md"
                        >
                          View Details
                          <ExternalLink className="w-3 h-3 ml-1.5" />
                        </Button>
                      )}
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>

          {/* Sidebar */}
          <div className="lg:sticky lg:top-24 space-y-5 h-fit">

            {/* Company Info */}
            <div className="bg-white dark:bg-gray-900 rounded-2xl border border-gray-200 dark:border-gray-800 p-5">
              <div className="flex items-center gap-2 mb-4 pb-3 border-b border-gray-100 dark:border-gray-800">
                <Building2 className="w-4 h-4 text-[#48a3e0]" />
                <h3 className="text-sm font-semibold text-gray-900 dark:text-white">
                  Company Info
                </h3>
              </div>
              <div className="space-y-3.5">
                {company.foundedYear && (
                  <div className="flex items-center gap-3">
                    <div className="w-8 h-8 rounded-lg bg-blue-50 dark:bg-[#48a3e0]/10 flex items-center justify-center flex-shrink-0">
                      <Calendar className="w-3.5 h-3.5 text-[#48a3e0]" />
                    </div>
                    <div>
                      <div className="text-xs text-gray-400 mb-0.5">Founded</div>
                      <div className="text-sm font-medium text-gray-800 dark:text-gray-200">
                        {company.foundedYear}
                      </div>
                    </div>
                  </div>
                )}
                {company.size && (
                  <div className="flex items-center gap-3">
                    <div className="w-8 h-8 rounded-lg bg-orange-50 dark:bg-[#ff3c00]/10 flex items-center justify-center flex-shrink-0">
                      <Users className="w-3.5 h-3.5 text-[#ff3c00]" />
                    </div>
                    <div>
                      <div className="text-xs text-gray-400 mb-0.5">Company Size</div>
                      <div className="text-sm font-medium text-gray-800 dark:text-gray-200">
                        {company.size}
                      </div>
                    </div>
                  </div>
                )}
                {company.email && (
                  <div className="flex items-center gap-3">
                    <div className="w-8 h-8 rounded-lg bg-violet-50 dark:bg-violet-950/30 flex items-center justify-center flex-shrink-0">
                      <Mail className="w-3.5 h-3.5 text-violet-500" />
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="text-xs text-gray-400 mb-0.5">Email</div>
                      <a
                        href={`mailto:${company.email}`}
                        className="text-sm font-medium text-[#48a3e0] hover:underline truncate block"
                      >
                        {company.email}
                      </a>
                    </div>
                  </div>
                )}
                {company.website && (
                  <div className="flex items-center gap-3">
                    <div className="w-8 h-8 rounded-lg bg-emerald-50 dark:bg-emerald-950/30 flex items-center justify-center flex-shrink-0">
                      <Globe className="w-3.5 h-3.5 text-emerald-500" />
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="text-xs text-gray-400 mb-0.5">Website</div>
                      <a
                        href={company.website}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="text-sm font-medium text-[#48a3e0] hover:underline truncate block"
                      >
                        {company.website.replace("https://", "").replace("http://", "").replace("www.", "")}
                      </a>
                    </div>
                  </div>
                )}
              </div>
            </div>

            {/* Benefits */}
            {company.benefits && company.benefits.length > 0 && (
              <div className="bg-white dark:bg-gray-900 rounded-2xl border border-gray-200 dark:border-gray-800 p-5">
                <div className="flex items-center gap-2 mb-4 pb-3 border-b border-gray-100 dark:border-gray-800">
                  <Award className="w-4 h-4 text-[#ff3c00]" />
                  <h3 className="text-sm font-semibold text-gray-900 dark:text-white">
                    Benefits & Perks
                  </h3>
                </div>
                <div className="flex flex-wrap gap-2">
                  {company.benefits.map((benefit, index) => (
                    <span
                      key={index}
                      className="inline-flex items-center text-xs font-medium px-2.5 py-1 rounded-full bg-gray-100 dark:bg-gray-800 text-gray-600 dark:text-gray-300 hover:bg-[#48a3e0]/10 hover:text-[#48a3e0] transition-colors duration-150 cursor-default"
                    >
                      {benefit}
                    </span>
                  ))}
                </div>
              </div>
            )}

            {/* Social links */}
            {(company.linkedin || company.twitter) && (
              <div className="bg-white dark:bg-gray-900 rounded-2xl border border-gray-200 dark:border-gray-800 p-5">
                <h3 className="text-sm font-semibold text-gray-900 dark:text-white mb-3">
                  Connect
                </h3>
                <div className="flex flex-wrap gap-2">
                  {company.linkedin && (
                    <a
                      href={company.linkedin}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-gray-600 dark:text-gray-300 bg-gray-50 dark:bg-gray-800 hover:bg-[#0077b5]/10 hover:text-[#0077b5] border border-gray-200 dark:border-gray-700 rounded-lg transition-colors duration-150"
                    >
                      <Building2 className="w-3.5 h-3.5 flex-shrink-0" />
                      LinkedIn
                    </a>
                  )}
                  {company.twitter && (
                    <a
                      href={company.twitter}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-gray-600 dark:text-gray-300 bg-gray-50 dark:bg-gray-800 hover:bg-[#1DA1F2]/10 hover:text-[#1DA1F2] border border-gray-200 dark:border-gray-700 rounded-lg transition-colors duration-150"
                    >
                      <Building2 className="w-3.5 h-3.5 flex-shrink-0" />
                      Twitter
                    </a>
                  )}
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default CompanyDetailPage;