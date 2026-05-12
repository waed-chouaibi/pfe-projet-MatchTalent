import { useState, useEffect } from "react";
import { Link, useNavigate } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";
import { Sparkles, Briefcase, MapPin, Heart, Brain, Zap, Loader2 } from "lucide-react";
import { toast } from "sonner";
import { useAuth } from "@/context/AuthContext";
import ApplyJobModal from "@/components/ApplyJobModal";
import API from "@/services/api";

const RecommendationsPage = () => {
  const [isVisible, setIsVisible] = useState(false);
  const [selectedJob, setSelectedJob] = useState(null);
  const [isApplyModalOpen, setIsApplyModalOpen] = useState(false);
  const [savedJobs, setSavedJobs] = useState([]);
  const [recommendations, setRecommendations] = useState([]);
  const [loading, setLoading] = useState(true);
  const { user } = useAuth();
  const navigate = useNavigate();

  useEffect(() => {
    setIsVisible(true);
    if (user && user.id) {
      fetchRecommendations();
      loadSavedJobs();
    } else {
      setLoading(false);
    }
  }, [user]);

  const fetchRecommendations = async () => {
    setLoading(true);
    try {
      const response = await API.GetRecommendations(user.id);
      console.log("Recommendations response:", response);
      
      // Handle response properly
      const recommendationsData = response.data || response;
      setRecommendations(Array.isArray(recommendationsData) ? recommendationsData : []);
    } catch (error) {
      console.error("Error fetching recommendations:", error);
      toast.error("Failed to load recommendations");
      setRecommendations([]);
    } finally {
      setLoading(false);
    }
  };

  const loadSavedJobs = () => {
    const saved = localStorage.getItem("savedJobs");
    if (saved) setSavedJobs(JSON.parse(saved));
  };

  const handleApplyClick = async (job) => {
    if (!user) {
      toast.error("Please login to apply");
      navigate("/login");
      return;
    }
    setSelectedJob(job);
    setIsApplyModalOpen(true);
    
    // Mark recommendation as applied
    try {
      if (job.id) {
        await API.MarkRecommendationAsApplied(job.id);
        // Update local state
        setRecommendations(prev => 
          prev.map(j => j.id === job.id ? { ...j, isApplied: true } : j)
        );
      }
    } catch (error) {
      console.error("Error marking recommendation:", error);
    }
  };

  const handleApplySubmit = async () => {
    try {
      await API.ApplyToJob(selectedJob.jobId || selectedJob.id, { candidatId: user.id });
      toast.success(`Successfully applied to ${selectedJob.title}!`);
      
      // Update local state
      setRecommendations(prev => 
        prev.map(job => 
          job.id === selectedJob.id ? { ...job, isApplied: true } : job
        )
      );
    } catch (error) {
      console.error("Error applying:", error);
      toast.error("Failed to apply. Please try again.");
    }
    setIsApplyModalOpen(false);
  };

  const toggleSaveJob = (jobId, jobTitle, event) => {
    event.stopPropagation();
    if (!user) {
      toast.error("Please login to save jobs");
      return;
    }
    if (savedJobs.includes(jobId)) {
      const newSaved = savedJobs.filter(id => id !== jobId);
      setSavedJobs(newSaved);
      localStorage.setItem("savedJobs", JSON.stringify(newSaved));
      toast.success("Job removed from saved");
    } else {
      const newSaved = [...savedJobs, jobId];
      setSavedJobs(newSaved);
      localStorage.setItem("savedJobs", JSON.stringify(newSaved));
      toast.success(`${jobTitle} saved successfully`);
    }
  };

  const handleJobClick = (job) => {
    // Mark as viewed when clicked
    if (!job.isViewed && job.id) {
      API.MarkRecommendationAsViewed(job.id).catch(console.error);
    }
    navigate(`/jobs/${job.jobId || job.id}`);
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[400px]">
        <Loader2 className="w-8 h-8 animate-spin text-[#48a3e0]" />
      </div>
    );
  }

  return (
    <div className="bg-gradient-to-br from-background via-background to-primary/5 min-h-screen">
      <div className="container mx-auto px-4 py-8 max-w-5xl">
        <Card className="overflow-hidden shadow-xl border-0 rounded-2xl">
          <div className="bg-gradient-to-r from-[#48a3e0] to-[#ff3c00] text-white py-6 px-8">
            <div className="flex items-center gap-3">
              <div className="w-12 h-12 rounded-xl bg-white/20 flex items-center justify-center">
                <Brain className="w-6 h-6" />
              </div>
              <div>
                <h1 className="text-2xl md:text-3xl font-bold">AI-Powered Recommendations</h1>
                <p className="text-white/80 text-sm mt-1">Personalized job matches based on your skills and profile</p>
              </div>
            </div>
          </div>

          <CardContent className="p-8">
            {/* Info Card */}
            <Card className="mb-6 border-[#48a3e0]/20 bg-gradient-to-r from-[#48a3e0]/5 to-[#ff3c00]/5">
              <CardContent className="p-4">
                <div className="flex items-start gap-3">
                  <div className="w-8 h-8 rounded-lg bg-gradient-to-r from-[#48a3e0] to-[#ff3c00] flex items-center justify-center flex-shrink-0">
                    <Zap className="w-4 h-4 text-white" />
                  </div>
                  <div>
                    <p className="text-muted-foreground text-sm">
                      Based on your profile, we've found <strong className="text-[#48a3e0]">{recommendations.length} jobs</strong> that match your skills and experience.
                    </p>
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Recommendations List */}
            {recommendations.length > 0 ? (
              <div className="space-y-4">
                {recommendations.map((job, i) => (
                  <Card 
                    key={job.id} 
                    className="group hover:shadow-lg transition-all duration-300 cursor-pointer border border-gray-100 hover:border-[#48a3e0]/30"
                    onClick={() => handleJobClick(job)}
                    style={{
                      opacity: isVisible ? 1 : 0,
                      transform: isVisible ? "translateY(0)" : "translateY(20px)",
                      transition: `opacity 0.5s ease-out, transform 0.5s ease-out`,
                      transitionDelay: `${i * 0.05}s`,
                    }}
                  >
                    <CardContent className="p-5">
                      <div className="flex flex-col md:flex-row md:items-start justify-between gap-4">
                        <div className="flex-1">
                          <div className="flex items-center gap-3 mb-2">
                            <div className="w-10 h-10 rounded-xl bg-gradient-to-r from-[#48a3e0] to-[#ff3c00] flex items-center justify-center text-white font-bold text-sm">
                              {job.logo || (job.company?.substring(0,2) || 'JD')}
                            </div>
                            <div>
                              <h3 className="font-semibold text-lg group-hover:text-[#48a3e0] transition-colors">
                                {job.title}
                              </h3>
                              <p className="text-sm text-muted-foreground">{job.company}</p>
                            </div>
                          </div>
                          
                          <div className="flex flex-wrap items-center gap-3 text-sm text-muted-foreground mb-2">
                            <span className="flex items-center gap-1">
                              <MapPin className="w-4 h-4" />
                              {job.location}
                            </span>
                            <span className="flex items-center gap-1">
                              <Briefcase className="w-4 h-4" />
                              {job.type}
                            </span>
                            <span className="font-medium text-foreground">{job.salary}</span>
                          </div>
                          
                          <div className="flex flex-wrap gap-2">
                            {job.tags?.map((tag, idx) => (
                              <Badge key={idx} variant="secondary" className="text-xs">
                                {tag}
                              </Badge>
                            ))}
                          </div>
                          
                          {job.reason && (
                            <p className="text-xs text-muted-foreground mt-2 italic">
                              💡 {job.reason}
                            </p>
                          )}
                        </div>
                        
                        <div className="flex flex-row md:flex-col items-center md:items-end gap-3">
                          <Badge className="bg-gradient-to-r from-[#48a3e0] to-[#ff3c00] text-white text-sm px-3 py-1">
                            {Math.round(job.matchScore)}% Match
                          </Badge>
                          <div className="flex gap-2">
                            <Button 
                              className="bg-gradient-to-r from-[#48a3e0] to-[#ff3c00] hover:shadow-lg transition-all"
                              onClick={(e) => {
                                e.stopPropagation();
                                handleApplyClick(job);
                              }}
                              disabled={job.isApplied}
                            >
                              {job.isApplied ? "Applied" : "Apply Now"}
                            </Button>
                            <Button 
                              variant="outline" 
                              size="icon"
                              onClick={(e) => toggleSaveJob(job.jobId || job.id, job.title, e)}
                              className="hover:bg-red-50"
                            >
                              <Heart className={`w-4 h-4 ${savedJobs.includes(job.jobId || job.id) ? "fill-red-500 text-red-500" : ""}`} />
                            </Button>
                          </div>
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </div>
            ) : (
              <Card className="border-dashed">
                <CardContent className="p-12 text-center">
                  <Brain className="w-16 h-16 text-muted-foreground mx-auto mb-4" />
                  <h3 className="text-lg font-semibold mb-2">No recommendations yet</h3>
                  <p className="text-muted-foreground mb-6 max-w-md mx-auto">
                    Complete your profile with skills and experience to get personalized job recommendations
                  </p>
                  <Button 
                    className="bg-gradient-to-r from-[#48a3e0] to-[#ff3c00]"
                    asChild
                  >
                    <Link to="/profile">Complete Profile</Link>
                  </Button>
                </CardContent>
              </Card>
            )}
          </CardContent>
        </Card>
      </div>

      {selectedJob && (
        <ApplyJobModal 
          isOpen={isApplyModalOpen} 
          onClose={() => setIsApplyModalOpen(false)} 
          jobTitle={selectedJob.title} 
          companyName={selectedJob.company} 
          onApply={handleApplySubmit} 
        />
      )}
    </div>
  );
};

export default RecommendationsPage;