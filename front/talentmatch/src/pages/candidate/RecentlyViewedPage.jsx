import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { 
  Briefcase, 
  MapPin, 
  Eye, 
  Trash2,
  Loader2,
  ArrowLeft,
  Clock,
  Building2
} from "lucide-react";
import { toast } from "sonner";
import useRecentlyViewed from "@/hooks/useRecentlyViewed";

const RecentlyViewedPage = () => {
  const navigate = useNavigate();
  const { recentlyViewed, loading, removeFromRecentlyViewed, clearAllRecentlyViewed } = useRecentlyViewed();
  const [deletingId, setDeletingId] = useState(null);

  const formatTimeAgo = (dateString) => {
    if (!dateString) return "Recently";
    
    const date = new Date(dateString);
    const now = new Date();
    const diffMs = now - date;
    const diffMins = Math.floor(diffMs / (1000 * 60));
    const diffHours = Math.floor(diffMs / (1000 * 60 * 60));
    const diffDays = Math.floor(diffMs / (1000 * 60 * 60 * 24));

    if (diffMins < 1) return "Just now";
    if (diffMins < 60) return `${diffMins} minute${diffMins !== 1 ? 's' : ''} ago`;
    if (diffHours < 24) return `${diffHours} hour${diffHours !== 1 ? 's' : ''} ago`;
    if (diffDays < 7) return `${diffDays} day${diffDays !== 1 ? 's' : ''} ago`;
    if (diffDays < 30) return `${Math.floor(diffDays / 7)} week${Math.floor(diffDays / 7) !== 1 ? 's' : ''} ago`;
    return date.toLocaleDateString();
  };

  const handleRemoveItem = async (jobId) => {
    setDeletingId(jobId);
    await removeFromRecentlyViewed(jobId);
    setDeletingId(null);
  };

  const handleClearAll = async () => {
    if (window.confirm('Are you sure you want to clear all recently viewed jobs?')) {
      await clearAllRecentlyViewed();
    }
  };

  const handleJobClick = (job) => {
    const jobId = job.jobId || job.id;
    navigate(`/jobs/${jobId}`);
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[400px]">
        <Loader2 className="w-8 h-8 animate-spin text-[#48a3e0]" />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 via-white to-blue-50">
      <div className="container mx-auto px-4 py-8 max-w-5xl">
        {/* Header with Back Button */}
        <div className="mb-6">
          <Button
            variant="ghost"
            onClick={() => navigate(-1)}
            className="mb-4 text-gray-600 hover:text-[#48a3e0]"
          >
            <ArrowLeft className="w-4 h-4 mr-2" />
            Back
          </Button>
        </div>

        {/* Main Card */}
        <Card className="overflow-hidden shadow-xl border-0 rounded-2xl">
          {/* Gradient Header */}
          <div className="bg-gradient-to-r from-[#48a3e0] to-[#ff3c00] text-white py-6 px-8">
            <div className="flex items-center justify-between flex-wrap gap-4">
              <div className="flex items-center gap-3">
                <div className="w-12 h-12 rounded-xl bg-white/20 flex items-center justify-center backdrop-blur-sm">
                  <Eye className="w-6 h-6" />
                </div>
                <div>
                  <h1 className="text-2xl md:text-3xl font-bold">Recently Viewed</h1>
                  <p className="text-white/80 text-sm mt-1">
                    Jobs you've viewed in the last 30 days
                  </p>
                </div>
              </div>
              {recentlyViewed.length > 0 && (
                <Button 
                  variant="outline" 
                  onClick={handleClearAll} 
                  className="bg-white/10 border-white/20 text-white hover:bg-white/20 hover:text-white transition-all"
                >
                  <Trash2 className="w-4 h-4 mr-2" />
                  Clear All
                </Button>
              )}
            </div>
          </div>

          <CardContent className="p-8">
            {recentlyViewed.length > 0 ? (
              <div className="space-y-4">
                {recentlyViewed.map((job, index) => (
                  <Card
                    key={job.id || job.jobId || index}
                    className="group hover:shadow-lg transition-all duration-300 border border-gray-100 hover:border-[#48a3e0]/30 cursor-pointer"
                    onClick={() => handleJobClick(job)}
                  >
                    <CardContent className="p-5">
                      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                        <div className="flex-1">
                          <div className="flex items-center gap-3 mb-3">
                            <div className="w-12 h-12 rounded-xl bg-gradient-to-r from-[#48a3e0] to-[#ff3c00] flex items-center justify-center text-white font-bold text-lg">
                              {job.logo || (job.company?.charAt(0) || "J")}
                            </div>
                            <div>
                              <h3 className="font-semibold text-xl group-hover:text-[#48a3e0] transition-colors">
                                {job.title}
                              </h3>
                              <p className="text-sm text-gray-500">{job.company}</p>
                            </div>
                          </div>
                          
                          <div className="flex flex-wrap items-center gap-4 text-sm text-gray-600">
                            <span className="flex items-center gap-1">
                              <MapPin className="w-4 h-4" />
                              {job.location || "Remote"}
                            </span>
                            <span className="flex items-center gap-1">
                              <Briefcase className="w-4 h-4" />
                              {job.type || "Full-time"}
                            </span>
                            {job.salary && (
                              <span className="font-medium text-green-600">
                                {job.salary}
                              </span>
                            )}
                            <span className="flex items-center gap-1 text-gray-400">
                              <Clock className="w-3 h-3" />
                              {formatTimeAgo(job.viewedAt || job.viewed_date)}
                            </span>
                          </div>
                        </div>
                        
                        <div className="flex gap-2" onClick={(e) => e.stopPropagation()}>
                          <Button 
                            className="bg-gradient-to-r from-[#48a3e0] to-[#ff3c00] hover:shadow-lg transition-all"
                            onClick={() => navigate(`/jobs/${job.jobId || job.id}/apply`)}
                          >
                            Apply Now
                          </Button>
                          <Button
                            variant="ghost"
                            size="icon"
                            onClick={() => handleRemoveItem(job.jobId || job.id)}
                            disabled={deletingId === (job.jobId || job.id)}
                            className="text-red-500 hover:text-red-600 hover:bg-red-50"
                          >
                            {deletingId === (job.jobId || job.id) ? (
                              <Loader2 className="w-4 h-4 animate-spin" />
                            ) : (
                              <Trash2 className="w-4 h-4" />
                            )}
                          </Button>
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </div>
            ) : (
              <div className="text-center py-16">
                <div className="w-20 h-20 rounded-full bg-gray-100 flex items-center justify-center mx-auto mb-4">
                  <Eye className="w-10 h-10 text-gray-400" />
                </div>
                <h3 className="text-xl font-semibold mb-2 text-gray-700">No recently viewed jobs</h3>
                <p className="text-gray-500 mb-6">Start browsing jobs to see them here</p>
                <Button 
                  className="bg-gradient-to-r from-[#48a3e0] to-[#ff3c00] hover:shadow-lg transition-all"
                  onClick={() => navigate("/jobs")}
                >
                  Browse Jobs
                </Button>
              </div>
            )}
          </CardContent>
        </Card>

        {/* Tips Section */}
        {recentlyViewed.length > 0 && (
          <div className="mt-6 p-4 bg-blue-50 rounded-lg border border-blue-100">
            <h4 className="font-semibold text-blue-800 mb-2">💡 Pro Tip</h4>
            <p className="text-sm text-blue-700">
              Recently viewed jobs are saved for 30 days. Apply quickly to jobs you're interested in before they expire!
            </p>
          </div>
        )}
      </div>
    </div>
  );
};

export default RecentlyViewedPage;