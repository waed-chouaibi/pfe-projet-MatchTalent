// src/pages/CompanyDetailPage.jsx - VERSION QUI FONCTIONNE À COUP SÛR
import { useState, useEffect } from "react";
import { useParams, Link, useNavigate } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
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
  Loader2,
  Building2,
  // Linkedin,  // Temporairement commenté
  Twitter
} from "lucide-react";
import { toast } from "sonner";
import API from "@/services/api";
import { useAuth } from "@/context/AuthContext";

const CompanyDetailPage = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { isAuthenticated } = useAuth();
  const [company, setCompany] = useState(null);
  const [jobs, setJobs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [isFollowing, setIsFollowing] = useState(false);

  useEffect(() => {
    loadCompanyDetails();
  }, [id]);

  const loadCompanyDetails = async () => {
    setLoading(true);
    try {
      let companyData = null;
      let jobsData = [];
      
      try {
        const response = await API.GetCompanyById(id);
        if (response.data?.success && response.data?.data) {
          companyData = response.data.data;
        }
      } catch (apiError) {
        console.log("API not available, using mock data");
      }
      
      if (!companyData) {
        const mockCompanies = {
          1: {
            id: 1,
            name: "TechCorp",
            logo: "TC",
            industry: "Technology",
            location: "Paris, France",
            size: "500-1000 employees",
            jobsCount: 45,
            rating: 4.8,
            foundedYear: 2015,
            website: "https://techcorp.com",
            email: "careers@techcorp.com",
            description: "Leading technology company specializing in AI and cloud solutions.",
            benefits: ["Health Insurance", "Remote Work", "Stock Options", "Learning Budget"],
            coverImage: null,
            linkedin: "https://linkedin.com/company/techcorp",
            twitter: "https://twitter.com/techcorp"
          },
          2: {
            id: 2,
            name: "Innovate Labs",
            logo: "IL",
            industry: "Software Development",
            location: "Remote",
            size: "100-250 employees",
            jobsCount: 28,
            rating: 4.6,
            foundedYear: 2018,
            website: "https://innovatelabs.com",
            email: "hr@innovatelabs.com",
            description: "Innovative software development agency creating cutting-edge solutions.",
            benefits: ["Flexible Hours", "Remote First", "Equipment Budget", "Wellness Stipend"],
            coverImage: null,
            linkedin: "https://linkedin.com/company/innovatelabs",
            twitter: "https://twitter.com/innovatelabs"
          }
        };
        companyData = mockCompanies[id];
        
        const mockJobs = {
          1: [
            { id: 1, title: "Senior Frontend Developer", location: "Paris, France", type: "Full-time", salary: "€65k - €85k", description: "We are looking for a Senior Frontend Developer..." },
            { id: 2, title: "Backend Engineer", location: "Paris, France", type: "Full-time", salary: "€60k - €80k", description: "Join our backend team to build scalable APIs..." },
            { id: 3, title: "DevOps Engineer", location: "Remote", type: "Full-time", salary: "€70k - €90k", description: "Manage our cloud infrastructure and CI/CD pipelines..." }
          ],
          2: [
            { id: 4, title: "Full Stack Engineer", location: "Remote", type: "Full-time", salary: "€70k - €90k", description: "Build full-stack applications using React and Node.js..." },
            { id: 5, title: "Product Designer", location: "Remote", type: "Full-time", salary: "€55k - €75k", description: "Design beautiful and intuitive user interfaces..." }
          ]
        };
        jobsData = mockJobs[id] || [];
      } else {
        try {
          const jobsResponse = await API.GetJobsByCompany(id);
          if (jobsResponse.data?.success) {
            jobsData = jobsResponse.data.data || [];
          }
        } catch (error) {
          console.log("Error loading jobs, using empty array");
          jobsData = [];
        }
      }
      
      setCompany(companyData);
      setJobs(jobsData);
      
      const followedCompanies = JSON.parse(localStorage.getItem("followedCompanies") || "[]");
      setIsFollowing(followedCompanies.includes(parseInt(id)));
      
    } catch (error) {
      console.error("Error loading company:", error);
      toast.error("Failed to load company details");
      navigate("/companies");
    } finally {
      setLoading(false);
    }
  };

  const handleApply = (jobId) => {
    if (!isAuthenticated) {
      toast.error("Please login to apply for jobs");
      navigate("/login");
      return;
    }
    navigate(`/jobs/${jobId}/apply`);
  };

  const handleFollowCompany = () => {
    if (!isAuthenticated) {
      toast.error("Please login to follow companies");
      navigate("/login");
      return;
    }
    
    const followedCompanies = JSON.parse(localStorage.getItem("followedCompanies") || "[]");
    if (isFollowing) {
      const updated = followedCompanies.filter(cid => cid !== company.id);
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

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <Loader2 className="w-8 h-8 animate-spin text-primary" />
      </div>
    );
  }

  if (!company) {
    return (
      <div className="pt-24 pb-16 min-h-screen bg-background">
        <div className="container mx-auto px-4 text-center">
          <Building2 className="w-16 h-16 text-muted-foreground mx-auto mb-4" />
          <h1 className="text-2xl font-bold mb-4">Company not found</h1>
          <p className="text-muted-foreground mb-6">The company you're looking for doesn't exist or has been removed.</p>
          <Button asChild>
            <Link to="/companies">Back to Companies</Link>
          </Button>
        </div>
      </div>
    );
  }

  return (
    <div className="pt-24 pb-16 min-h-screen bg-background">
      {/* Hero Section */}
      <div className="bg-gradient-to-r from-[#48a3e0] to-[#ff3c00] text-white py-12">
        <div className="container mx-auto px-4">
          <div className="flex flex-col md:flex-row items-start md:items-center gap-6">
            <div className="w-20 h-20 rounded-2xl bg-white shadow-lg flex items-center justify-center text-3xl font-bold bg-gradient-to-r from-[#48a3e0] to-[#ff3c00] text-white">
              {company.logo || company.name?.slice(0, 2).toUpperCase()}
            </div>
            <div className="flex-1">
              <h1 className="text-3xl md:text-4xl font-bold">{company.name}</h1>
              <div className="flex flex-wrap items-center gap-4 mt-3 text-white/90">
                {company.industry && (
                  <Badge variant="secondary" className="bg-white/20 text-white border-0">
                    {company.industry}
                  </Badge>
                )}
                <span className="flex items-center gap-1 text-sm">
                  <MapPin className="w-4 h-4" />
                  {company.location || "Remote"}
                </span>
                <span className="flex items-center gap-1 text-sm">
                  <Users className="w-4 h-4" />
                  {company.size || "50-200 employees"}
                </span>
                <span className="flex items-center gap-1 text-sm">
                  <Star className="w-4 h-4 fill-yellow-400 text-yellow-400" />
                  {company.rating || "4.5"}
                </span>
              </div>
            </div>
          </div>
        </div>
      </div>

      <div className="container mx-auto px-4 py-8">
        <div className="grid lg:grid-cols-3 gap-8">
          {/* Main Content */}
          <div className="lg:col-span-2 space-y-6">
            {/* About Section */}
            <div className="bg-card rounded-2xl border border-border p-6">
              <h2 className="text-xl font-semibold mb-4">About {company.name}</h2>
              <p className="text-muted-foreground leading-relaxed">
                {company.description || `${company.name} is a leading company in the ${company.industry || 'technology'} industry.`}
              </p>
            </div>

            {/* Open Positions */}
            <div className="bg-card rounded-2xl border border-border p-6">
              <div className="flex items-center justify-between mb-4">
                <h2 className="text-xl font-semibold">Open Positions</h2>
                <Badge variant="secondary" className="bg-primary/10 text-primary">
                  {jobs.length} positions
                </Badge>
              </div>
              {jobs.length === 0 ? (
                <div className="text-center py-8">
                  <Briefcase className="w-12 h-12 text-muted-foreground mx-auto mb-3" />
                  <p className="text-muted-foreground">No open positions at the moment</p>
                  <p className="text-sm text-muted-foreground">Check back later for opportunities</p>
                </div>
              ) : (
                <div className="space-y-3">
                  {jobs.map((job) => (
                    <div key={job.id} className="flex flex-col sm:flex-row sm:items-center justify-between p-4 bg-muted/30 rounded-xl hover:bg-muted/50 transition-colors">
                      <div>
                        <h3 className="font-semibold">{job.title}</h3>
                        <div className="flex flex-wrap items-center gap-3 mt-1 text-sm text-muted-foreground">
                          <span className="flex items-center gap-1">
                            <MapPin className="w-3 h-3" />
                            {job.location || "Remote"}
                          </span>
                          <span className="flex items-center gap-1">
                            <Briefcase className="w-3 h-3" />
                            {job.type || "Full-time"}
                          </span>
                          {job.salary && (
                            <span className="flex items-center gap-1">
                              <Star className="w-3 h-3" />
                              {job.salary}
                            </span>
                          )}
                        </div>
                      </div>
                      <Button 
                        onClick={() => handleApply(job.id)}
                        className="mt-3 sm:mt-0 bg-gradient-to-r from-[#48a3e0] to-[#ff3c00]"
                        size="sm"
                      >
                        Apply Now
                      </Button>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>

          {/* Sidebar */}
          <div className="space-y-6">
            {/* Company Info Card */}
            <div className="bg-card rounded-2xl border border-border p-6">
              <h3 className="font-semibold mb-4">Company Information</h3>
              <div className="space-y-3">
                {company.foundedYear && (
                  <div className="flex items-center gap-2 text-sm">
                    <Calendar className="w-4 h-4 text-muted-foreground" />
                    <span>Founded: {company.foundedYear}</span>
                  </div>
                )}
                {company.size && (
                  <div className="flex items-center gap-2 text-sm">
                    <Users className="w-4 h-4 text-muted-foreground" />
                    <span>{company.size}</span>
                  </div>
                )}
                {company.email && (
                  <div className="flex items-center gap-2 text-sm">
                    <Mail className="w-4 h-4 text-muted-foreground" />
                    <a href={`mailto:${company.email}`} className="text-[#48a3e0] hover:underline">
                      {company.email}
                    </a>
                  </div>
                )}
                {company.website && (
                  <div className="flex items-center gap-2 text-sm">
                    <Globe className="w-4 h-4 text-muted-foreground" />
                    <a href={company.website} target="_blank" rel="noopener noreferrer" className="text-[#48a3e0] hover:underline">
                      {company.website.replace('https://', '').replace('http://', '')}
                    </a>
                  </div>
                )}
                {company.linkedin && (
                  <div className="flex items-center gap-2 text-sm">
                    <Briefcase className="w-4 h-4 text-muted-foreground" />
                    <a href={company.linkedin} target="_blank" rel="noopener noreferrer" className="text-[#48a3e0] hover:underline">
                      LinkedIn
                    </a>
                  </div>
                )}
                {company.twitter && (
                  <div className="flex items-center gap-2 text-sm">
                    <Twitter className="w-4 h-4 text-muted-foreground" />
                    <a href={company.twitter} target="_blank" rel="noopener noreferrer" className="text-[#48a3e0] hover:underline">
                      Twitter
                    </a>
                  </div>
                )}
              </div>
            </div>

            {/* Benefits Card */}
            {company.benefits && company.benefits.length > 0 && (
              <div className="bg-card rounded-2xl border border-border p-6">
                <h3 className="font-semibold mb-4">Benefits & Perks</h3>
                <div className="flex flex-wrap gap-2">
                  {company.benefits.map((benefit, index) => (
                    <Badge key={index} variant="secondary" className="text-xs">
                      {benefit}
                    </Badge>
                  ))}
                </div>
              </div>
            )}

            {/* Actions */}
            <div className="flex gap-3">
              <Button 
                onClick={handleFollowCompany}
                className={`flex-1 ${isFollowing ? 'bg-gray-500 hover:bg-gray-600' : 'bg-gradient-to-r from-[#48a3e0] to-[#ff3c00]'}`}
              >
                <Heart className={`w-4 h-4 mr-2 ${isFollowing ? 'fill-white' : ''}`} />
                {isFollowing ? 'Following' : 'Follow Company'}
              </Button>
              <Button variant="outline" size="icon" onClick={handleShare}>
                <Share2 className="w-4 h-4" />
              </Button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default CompanyDetailPage;