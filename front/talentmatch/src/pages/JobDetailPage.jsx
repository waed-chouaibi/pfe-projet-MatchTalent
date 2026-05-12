// src/pages/JobDetailPage.jsx - COMPLETE CORRECTED VERSION WITH CV UPLOAD
import { useState, useEffect } from "react";
import { useParams, useNavigate, Link } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import {
  MapPin,
  Briefcase,
  Calendar,
  Clock,
  DollarSign,
  Building2,
  ArrowLeft,
  Loader2,
  CheckCircle,
  Send,
  Award,
  Heart,
  Share2,
  ExternalLink,
  GraduationCap,
} from "lucide-react";
import { toast } from "sonner";
import API from "@/services/api";
import { useAuth } from "@/context/AuthContext";
import ApplyJobModal from "@/components/ApplyJobModal";

const JobDetailPage = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { isAuthenticated, user, isCandidate } = useAuth();
  const [job, setJob] = useState(null);
  const [company, setCompany] = useState(null);
  const [loading, setLoading] = useState(true);
  const [hasApplied, setHasApplied] = useState(false);
  const [isSaved, setIsSaved] = useState(false);
  const [applicationStatus, setApplicationStatus] = useState(null);
  const [isApplyModalOpen, setIsApplyModalOpen] = useState(false);

  useEffect(() => {
    if (id) {
      loadJobDetails();
      if (isAuthenticated) {
        checkIfApplied();
        checkIfSaved();
      }
    }
  }, [id, isAuthenticated]);

  const loadJobDetails = async () => {
    setLoading(true);
    try {
      const response = await API.GetJobDetails(id);
      
      let jobData = null;
      if (response.data?.data) {
        jobData = response.data.data;
      } else if (response.data) {
        jobData = response.data;
      }
      
      if (!jobData) {
        throw new Error("Job not found");
      }
      
      setJob(jobData);
      
      if (jobData.entreprise) {
        setCompany(jobData.entreprise);
      }
      
    } catch (error) {
      console.error("Error loading job:", error);
      toast.error("Failed to load job details");
      navigate("/jobs");
    } finally {
      setLoading(false);
    }
  };

  const checkIfApplied = async () => {
    if (!isAuthenticated || !isCandidate) return;
    
    try {
      const response = await API.GetUserJobApplications();
      let applications = [];
      
      if (response.data?.data && Array.isArray(response.data.data)) {
        applications = response.data.data;
      } else if (Array.isArray(response.data)) {
        applications = response.data;
      }
      
      const alreadyApplied = applications.some(app => 
        app.offreemploiId === parseInt(id) || app.jobId === parseInt(id)
      );
      
      setHasApplied(alreadyApplied);
      
      const currentApp = applications.find(app => 
        app.offreemploiId === parseInt(id) || app.jobId === parseInt(id)
      );
      if (currentApp) {
        setApplicationStatus(currentApp.statut || currentApp.status);
      }
      
    } catch (error) {
      console.log("No applications found");
      setHasApplied(false);
    }
  };

  const checkIfSaved = async () => {
    if (!isAuthenticated) return;
    
    try {
      const response = await API.CheckJobSaved(id);
      setIsSaved(response.data?.saved || false);
    } catch (error) {
      console.error("Error checking saved status:", error);
    }
  };

  const handleOpenApplyModal = () => {
    if (!isAuthenticated) {
      toast.error("Please login to apply for this job");
      navigate("/login", { state: { from: `/jobs/${id}` } });
      return;
    }
    
    if (!isCandidate) {
      toast.error("Only candidates can apply for jobs");
      return;
    }
    
    if (hasApplied) {
      toast.info("You have already applied for this position");
      return;
    }
    
    setIsApplyModalOpen(true);
  };

  const handleApplySuccess = async () => {
    setHasApplied(true);
    setApplicationStatus("pending");
    setIsApplyModalOpen(false);
    toast.success("Application submitted successfully!");
  };

  const handleSaveJob = async () => {
    if (!isAuthenticated) {
      toast.error("Please login to save jobs");
      navigate("/login");
      return;
    }
    
    try {
      if (isSaved) {
        await API.UnsaveJob(id);
        setIsSaved(false);
        toast.success("Job removed from saved");
      } else {
        await API.SaveJob(id);
        setIsSaved(true);
        toast.success("Job saved for later");
      }
    } catch (error) {
      console.error("Error saving job:", error);
      toast.error("Failed to save job");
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

  const getStatusBadge = () => {
    switch (applicationStatus) {
      case 'pending':
        return <Badge className="bg-yellow-500 text-white">Pending Review</Badge>;
      case 'accepted':
        return <Badge className="bg-green-500 text-white">Application Accepted</Badge>;
      case 'rejected':
        return <Badge className="bg-red-500 text-white">Not Selected</Badge>;
      default:
        return null;
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 dark:bg-gray-950 pt-24">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 py-12">
          <div className="flex items-center justify-center py-20">
            <Loader2 className="w-8 h-8 animate-spin text-[#48a3e0]" />
          </div>
        </div>
      </div>
    );
  }

  if (!job) {
    return (
      <div className="min-h-screen bg-gray-50 dark:bg-gray-950 pt-24">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 py-12 text-center">
          <div className="w-20 h-20 mx-auto mb-6 rounded-2xl bg-gradient-to-br from-red-100 to-red-200 dark:from-red-900/20 dark:to-red-800/20 flex items-center justify-center">
            <Briefcase className="w-10 h-10 text-red-400" />
          </div>
          <h1 className="text-2xl font-bold text-gray-900 dark:text-white mb-2">
            Job Not Found
          </h1>
          <p className="text-gray-500 dark:text-gray-400 mb-6">
            The position you're looking for doesn't exist or has been filled.
          </p>
          <Button asChild className="bg-[#48a3e0] hover:bg-[#3a8fcc]">
            <Link to="/jobs">Browse All Jobs</Link>
          </Button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-950 pt-24">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 py-8">
        
        <Link
          to="/jobs"
          className="inline-flex items-center gap-1.5 text-sm text-gray-500 hover:text-gray-700 dark:text-gray-400 dark:hover:text-gray-300 mb-6 transition-colors group"
        >
          <ArrowLeft className="w-4 h-4 group-hover:-translate-x-0.5 transition-transform" />
          Back to Jobs
        </Link>

        <div className="bg-white dark:bg-gray-900 rounded-2xl border border-gray-200 dark:border-gray-800 shadow-sm overflow-hidden">
          
          <div className="p-6 md:p-8 border-b border-gray-100 dark:border-gray-800">
            <div className="flex flex-wrap items-start justify-between gap-4">
              <div className="flex-1">
                <div className="flex items-center gap-3 mb-3">
                  <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-[#48a3e0] to-[#3a8fcc] flex items-center justify-center text-white font-bold text-lg">
                    {job.titre?.slice(0, 2).toUpperCase() || "JD"}
                  </div>
                  <div>
                    <div className="flex items-center gap-3 flex-wrap">
                      <h1 className="text-xl md:text-2xl font-bold text-gray-900 dark:text-white">
                        {job.titre || job.title}
                      </h1>
                      {applicationStatus && getStatusBadge()}
                    </div>
                    <Link 
                      to={`/companies/${company?.id || job.entreprise?.id}`}
                      className="text-sm text-[#48a3e0] hover:underline mt-1 inline-block"
                    >
                      {company?.name || job.entreprise?.nomEntreprise}
                    </Link>
                  </div>
                </div>
                
                <div className="flex flex-wrap gap-3 mt-4">
                  {job.ville && (
                    <Badge variant="outline" className="gap-1">
                      <MapPin className="w-3 h-3" />
                      {job.ville}
                    </Badge>
                  )}
                  {job.typeContrat && (
                    <Badge variant="outline" className="gap-1">
                      <Briefcase className="w-3 h-3" />
                      {job.typeContrat}
                    </Badge>
                  )}
                  {job.salaireMin && job.salaireMax && (
                    <Badge variant="outline" className="gap-1 text-emerald-600 dark:text-emerald-400">
                      <DollarSign className="w-3 h-3" />
                      {job.salaireMin.toLocaleString()} - {job.salaireMax.toLocaleString()} €
                    </Badge>
                  )}
                  <Badge variant="outline" className="gap-1">
                    <Clock className="w-3 h-3" />
                    Posted {job.created_at ? new Date(job.created_at).toLocaleDateString() : "Recently"}
                  </Badge>
                </div>
              </div>
              
              <div className="flex gap-2">
                <Button
                  variant="outline"
                  size="icon"
                  onClick={handleSaveJob}
                  className="border-gray-200 dark:border-gray-700"
                >
                  <Heart className={`w-4 h-4 ${isSaved ? "fill-red-500 text-red-500" : ""}`} />
                </Button>
                <Button
                  variant="outline"
                  size="icon"
                  onClick={handleShare}
                  className="border-gray-200 dark:border-gray-700"
                >
                  <Share2 className="w-4 h-4" />
                </Button>
              </div>
            </div>
          </div>

          <div className="p-6 md:p-8">
            
            <div className="mb-8">
              <h2 className="text-lg font-semibold text-gray-900 dark:text-white mb-3">
                Job Description
              </h2>
              <div className="prose prose-sm max-w-none text-gray-600 dark:text-gray-400 leading-relaxed whitespace-pre-wrap">
                {job.description || "No description provided."}
              </div>
            </div>

            {job.competencesReuises && (
              <div className="mb-8">
                <h2 className="text-lg font-semibold text-gray-900 dark:text-white mb-3">
                  Requirements
                </h2>
                <div className="prose prose-sm max-w-none text-gray-600 dark:text-gray-400 leading-relaxed whitespace-pre-wrap">
                  {job.competencesReuises}
                </div>
              </div>
            )}

            <div className="grid sm:grid-cols-2 gap-6 mb-8">
              {job.niveauEtudesRequises && (
                <div className="flex items-start gap-3 p-4 bg-gray-50 dark:bg-gray-800/50 rounded-xl">
                  <GraduationCap className="w-5 h-5 text-[#48a3e0] mt-0.5" />
                  <div>
                    <div className="text-xs text-gray-500 dark:text-gray-400">Education Level</div>
                    <div className="font-medium text-gray-900 dark:text-white">
                      {job.niveauEtudesRequises}
                    </div>
                  </div>
                </div>
              )}
              
              {job.anneesExperienceMin !== undefined && (
                <div className="flex items-start gap-3 p-4 bg-gray-50 dark:bg-gray-800/50 rounded-xl">
                  <Award className="w-5 h-5 text-[#ff3c00] mt-0.5" />
                  <div>
                    <div className="text-xs text-gray-500 dark:text-gray-400">Experience Required</div>
                    <div className="font-medium text-gray-900 dark:text-white">
                      {job.anneesExperienceMin} {job.anneesExperienceMin === 1 ? "year" : "years"} minimum
                    </div>
                  </div>
                </div>
              )}
            </div>

            <div className="pt-6 border-t border-gray-100 dark:border-gray-800">
              {hasApplied ? (
                <div className="bg-emerald-50 dark:bg-emerald-950/20 rounded-xl p-4 flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <CheckCircle className="w-6 h-6 text-emerald-600 dark:text-emerald-400" />
                    <div>
                      <p className="font-medium text-emerald-800 dark:text-emerald-300">
                        Application Submitted!
                      </p>
                      <p className="text-sm text-emerald-600 dark:text-emerald-400">
                        Your application has been sent to the company. They will review it and get back to you soon.
                      </p>
                    </div>
                  </div>
                </div>
              ) : (
                <div className="flex flex-col sm:flex-row gap-4 items-center justify-between">
                  <div>
                    <p className="text-sm text-gray-500 dark:text-gray-400">
                      Ready to take the next step in your career?
                    </p>
                    <p className="text-xs text-gray-400 mt-1">
                      Submit your application and our team will review it.
                    </p>
                  </div>
                  <Button
                    onClick={handleOpenApplyModal}
                    className="bg-gradient-to-r from-[#48a3e0] to-[#ff3c00] hover:shadow-lg transition-all duration-300 px-8"
                  >
                    <Send className="w-4 h-4 mr-2" />
                    Apply Now
                  </Button>
                </div>
              )}
            </div>
          </div>
        </div>

        {company && (
          <div className="mt-6 bg-white dark:bg-gray-900 rounded-2xl border border-gray-200 dark:border-gray-800 p-6">
            <div className="flex items-start gap-4">
              <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-[#48a3e0] to-[#3a8fcc] flex items-center justify-center text-white font-bold text-lg">
                {company.name?.slice(0, 2).toUpperCase() || company.nomEntreprise?.slice(0, 2).toUpperCase()}
              </div>
              <div className="flex-1">
                <h3 className="font-semibold text-gray-900 dark:text-white">
                  About {company.name || company.nomEntreprise}
                </h3>
                <p className="text-sm text-gray-600 dark:text-gray-400 mt-1 line-clamp-2">
                  {company.description || `${company.name || company.nomEntreprise} is a leading company in the ${company.industry || company.secteurActivite || "technology"} industry.`}
                </p>
                <Link
                  to={`/companies/${company.id}`}
                  className="inline-flex items-center gap-1 text-sm text-[#48a3e0] hover:underline mt-3"
                >
                  View Company Profile
                  <ExternalLink className="w-3 h-3" />
                </Link>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Apply Job Modal */}
      <ApplyJobModal
        isOpen={isApplyModalOpen}
        onClose={() => setIsApplyModalOpen(false)}
        jobTitle={job?.titre || job?.title}
        companyName={company?.name || job?.entreprise?.nomEntreprise}
        jobId={id}
        onApply={handleApplySuccess}
      />
    </div>
  );
};

export default JobDetailPage;