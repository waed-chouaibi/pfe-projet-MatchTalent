// src/pages/shared/ProfilePage.jsx - COMPLETE CORRECTED VERSION
import { useState, useEffect } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import {
  Edit2, Save, X, Plus, Trash2, Briefcase, GraduationCap, Sparkles,
  MapPin, Mail, Phone, User, Users, Calendar, Award, Heart, Star, Camera, Loader2, Building2, CheckCircle,
  Bot, TrendingUp, AlertCircle, CheckCircle2, Zap
} from "lucide-react";
import { toast } from "sonner";
import { useAuth } from "@/context/AuthContext";
import api from "@/services/api"; // ✅ Use absolute import

// Import sidebars (they will be conditionally rendered based on role)
import CandidateSidebar from "@/sidebar/CandidateSidebar";
import CompanySidebar from "@/sidebar/CompanySidebar";

const ProfilePage = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user: authUser, isAuthenticated, logout } = useAuth();
  const [isEditing, setIsEditing] = useState(false);
  const [activeTab, setActiveTab] = useState("about");
  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);
  const [isUploading, setIsUploading] = useState(false);
  const [imageVersion, setImageVersion] = useState(Date.now());

  // AI Score state (candidate only)
  const [aiScore, setAiScore] = useState(null);         // full result from /profile-score
  const [aiScoreLoading, setAiScoreLoading] = useState(false);
  const [aiScoreError, setAiScoreError]   = useState(null);
  
  const targetUserId = id || authUser?.id;
  const isOwner = authUser?.id == targetUserId;
  
  // Role detection
  const userRole = authUser?.role?.toLowerCase();
  const isCompany = userRole === "company" || userRole === "entreprise";
  const isCandidate = userRole === "candidate" || userRole === "candidat";
  
  // Sidebar state
  const [isSidebarCollapsed, setIsSidebarCollapsed] = useState(false);
  const [isMobileSidebarOpen, setIsMobileSidebarOpen] = useState(false);
  
  // Profile state - unified for both roles
  const [profile, setProfile] = useState({
    // Common fields
    id: "",
    email: "",
    phone: "",
    location: "",
    country: "",
    website: "",
    linkedin: "",
    coverImage: "",
    // Candidate specific
    firstName: "",
    lastName: "",
    fullName: "",
    title: "",
    bio: "",
    avatar: "",
    github: "",
    // Company specific
    companyName: "",
    industry: "",
    size: "",
    description: "",
    logo: "",
    twitter: "",
    foundedYear: "",
    employeesCount: "",
  });
  
  // Candidate-specific arrays
  const [skills, setSkills] = useState([]);
  const [newSkill, setNewSkill] = useState("");
  const [experiences, setExperiences] = useState([]);
  const [education, setEducation] = useState([]);
  
  // Contact info
  const [contactInfo, setContactInfo] = useState({ 
    email: "", 
    phone: "", 
    linkedin: "", 
    github: "",
    twitter: "",
  });

  useEffect(() => {
    if (targetUserId && isAuthenticated) {
      fetchProfile();
    } else if (!isAuthenticated) {
      navigate("/login");
    }
  }, [targetUserId, isAuthenticated]);

  // Check mobile on resize
  useEffect(() => {
    const checkMobile = () => {
      if (window.innerWidth >= 1024) {
        setIsMobileSidebarOpen(false);
      }
    };
    window.addEventListener("resize", checkMobile);
    return () => window.removeEventListener("resize", checkMobile);
  }, []);

  const toggleSidebarCollapse = () => {
    setIsSidebarCollapsed(!isSidebarCollapsed);
  };

  const fetchProfile = async () => {
    setIsLoading(true);
    try {
      const response = await api.GetMyProfile();
      console.log("Profile API response:", response.data);
      
      if (response.data?.success) {
        const data = response.data.data;
        
        if (isCompany) {
          // Company profile
          setProfile({
            id: data.id,
            email: data.email || "",
            phone: data.telephone || "",
            location: data.ville || data.location || "",
            country: data.country || "",
            website: data.website || "",
            linkedin: data.linkedin || "",
            coverImage: data.coverImage || "",
            companyName: data.nomEntreprise || "",
            industry: data.secteurActivite || "",
            size: data.taille || "",
            description: data.description || data.bio || "",
            logo: data.logo || data.imageURL || "",
            twitter: data.twitter || "",
            foundedYear: data.foundedYear || "",
            employeesCount: data.employeesCount || "",
            firstName: "",
            lastName: "",
            fullName: "",
            title: "",
            bio: "",
            avatar: "",
            github: "",
          });
          
          setContactInfo({
            email: data.email || "",
            phone: data.telephone || "",
            linkedin: data.linkedin || "",
            github: "",
            twitter: data.twitter || "",
          });
        } else {
          // Candidate profile
          setProfile({
            id: data.id,
            email: data.email || "",
            phone: data.telephone || "",
            location: data.ville || data.location || "",
            country: data.country || "",
            website: data.website || "",
            linkedin: data.linkedin || "",
            coverImage: data.coverImage || "",
            firstName: data.prenom || "",
            lastName: data.nom || "",
            fullName: `${data.prenom || ''} ${data.nom || ''}`.trim(),
            title: data.titre || "",
            bio: data.bio || "",
            avatar: data.imageURL || "",
            github: data.github || "",
            companyName: "",
            industry: "",
            size: "",
            description: "",
            logo: "",
            twitter: "",
            foundedYear: "",
            employeesCount: "",
          });
          
          setSkills(data.skills?.map(s => typeof s === 'string' ? s : s.nom) || []);
          setExperiences(data.experiences || []);
          setEducation(data.education || []);
          
          setContactInfo({
            email: data.email || "",
            phone: data.telephone || "",
            linkedin: data.linkedin || "",
            github: data.github || "",
            twitter: "",
          });
        }
      }
    } catch (error) {
      console.error("Error fetching profile:", error);
      if (error.response?.status === 401) {
        toast.error("Session expired. Please login again.");
        logout();
        navigate("/login");
      } else {
        toast.error("Failed to load profile");
      }
    } finally {
      setIsLoading(false);
    }
  };

  const handleImageUpload = async (event) => {
    const file = event.target.files[0];
    if (!file) return;

    if (!file.type.startsWith('image/')) {
      toast.error('Please select an image file');
      return;
    }

    if (file.size > 5 * 1024 * 1024) {
      toast.error('Image size should be less than 5MB');
      return;
    }

    const formData = new FormData();
    formData.append('file', file);

    try {
      setIsUploading(true);
      toast.loading('Uploading image...', { id: 'upload' });
      
      const response = await api.UploadImage(formData);
      
      if (response.data?.success && response.data?.url) {
        const imageUrl = response.data.url;
        
        // Update profile with new image URL
        const updateField = isCompany ? { logo: imageUrl } : { imageURL: imageUrl };
        const updateResponse = await api.UpdateProfile(updateField);
        
        if (updateResponse.data?.success) {
          if (isCompany) {
            setProfile(prev => ({ ...prev, logo: imageUrl }));
          } else {
            setProfile(prev => ({ ...prev, avatar: imageUrl }));
          }
          setImageVersion(Date.now());
          toast.dismiss('upload');
          toast.success('Profile picture updated!');
          await fetchProfile();
        } else {
          toast.dismiss('upload');
          toast.error('Failed to update profile picture');
        }
      } else {
        toast.dismiss('upload');
        toast.error(response.data?.message || 'Failed to upload image');
      }
    } catch (error) {
      console.error('Upload error:', error);
      toast.dismiss('upload');
      toast.error('Failed to upload image');
    } finally {
      setIsUploading(false);
    }
  };

  const handleSave = async () => {
    setIsSaving(true);
    try {
      let profileData;
      
      if (isCompany) {
        profileData = {
          nomEntreprise: profile.companyName,
          secteurActivite: profile.industry,
          taille: profile.size,
          description: profile.description,
          email: contactInfo.email,
          telephone: contactInfo.phone,
          ville: profile.location,
          country: profile.country,
          website: profile.website,
          linkedin: contactInfo.linkedin,
          twitter: contactInfo.twitter,
          foundedYear: profile.foundedYear,
          employeesCount: profile.employeesCount,
          logo: profile.logo,
          coverImage: profile.coverImage,
        };
      } else {
        profileData = {
          nom: profile.lastName,
          prenom: profile.firstName,
          email: contactInfo.email,
          telephone: contactInfo.phone,
          ville: profile.location,
          country: profile.country,
          titre: profile.title,
          bio: profile.bio,
          website: profile.website,
          linkedin: contactInfo.linkedin,
          github: contactInfo.github,
          imageURL: profile.avatar,
          coverImage: profile.coverImage,
          skills: skills.map(skill => ({ nom: skill })),
          experiences: experiences,
          education: education,
        };
      }
      
      const response = await api.UpdateProfile(profileData);
      
      if (response.data?.success) {
        toast.success("Profile updated successfully!");
        await fetchProfile();
        setIsEditing(false);
      } else {
        throw new Error(response.data?.message || "Update failed");
      }
    } catch (error) {
      console.error("Error saving profile:", error);
      toast.error(error.response?.data?.message || "Failed to save changes");
    } finally {
      setIsSaving(false);
    }
  };

  const handleCancel = () => {
    setIsEditing(false);
    fetchProfile();
    toast.info("Changes discarded");
  };

  // Candidate-specific handlers
  const addSkill = () => {
    if (newSkill && !skills.includes(newSkill)) {
      setSkills([...skills, newSkill]);
      setNewSkill("");
      toast.success("Skill added");
    }
  };

  const removeSkill = (skill) => {
    setSkills(skills.filter(s => s !== skill));
    toast.success("Skill removed");
  };

  const addExperience = () => {
    setExperiences([...experiences, { 
      id: Date.now(), 
      titre: "", 
      entreprise: "", 
      dateDebut: "", 
      dateFin: "", 
      description: "" 
    }]);
  };

  const updateExperience = (id, field, value) => {
    setExperiences(experiences.map(exp => exp.id === id ? { ...exp, [field]: value } : exp));
  };

  const removeExperience = (id) => {
    setExperiences(experiences.filter(exp => exp.id !== id));
    toast.success("Experience removed");
  };

  const addEducation = () => {
    setEducation([...education, { 
      id: Date.now(), 
      diplome: "", 
      etablissement: "", 
      anneeObtention: "", 
      description: "" 
    }]);
  };

  const updateEducation = (id, field, value) => {
    setEducation(education.map(edu => edu.id === id ? { ...edu, [field]: value } : edu));
  };

  const removeEducation = (id) => {
    setEducation(education.filter(edu => edu.id !== id));
    toast.success("Education removed");
  };

  const generateCV = () => {
    toast.loading("AI is generating your CV...", { duration: 1500 });
    setTimeout(() => toast.success("CV generated! Check your email."), 1500);
  };

  // ── AI Score ─────────────────────────────────────────────────────────────────
  const fetchAiScore = async () => {
    setAiScoreLoading(true);
    setAiScoreError(null);
    try {
      const payload = {
        skills:      skills,
        bio:         profile.bio,
        title:       profile.title,
        firstName:   profile.firstName,
        lastName:    profile.lastName,
        location:    profile.location,
        phone:       contactInfo.phone,
        website:     profile.website,
        linkedin:    contactInfo.linkedin,
        github:      contactInfo.github,
        avatar:      profile.avatar,
        experiences: experiences,
        education:   education,
      };
      // Calls NestJS POST /ai-score/compute  (NestJS proxies to Python + saves result)
      const response = await api.ComputeAiScore(payload);
      setAiScore(response.data);
    } catch (err) {
      setAiScoreError("Could not reach the AI server. Make sure the backend is running.");
    } finally {
      setAiScoreLoading(false);
    }
  };

  const profileCompletion = () => {
    let completed = 0;
    const total = isCompany ? 8 : 9;
    
    if (isCompany) {
      if (profile.companyName) completed++;
      if (profile.industry) completed++;
      if (profile.size) completed++;
      if (profile.description?.length > 50) completed++;
      if (profile.website) completed++;
      if (profile.email) completed++;
      if (profile.location) completed++;
      if (profile.logo) completed++;
    } else {
      if (profile.fullName && profile.fullName !== " ") completed++;
      if (profile.title) completed++;
      if (profile.bio?.length > 50) completed++;
      if (skills.length > 0) completed++;
      if (experiences.length > 0) completed++;
      if (education.length > 0) completed++;
      if (profile.website) completed++;
      if (profile.location) completed++;
      if (profile.avatar) completed++;
    }
    
    return Math.round((completed / total) * 100);
  };

  const getAvatarUrl = () => {
    const avatarUrl = isCompany ? profile.logo : profile.avatar;
    return avatarUrl ? `${avatarUrl}?v=${imageVersion}` : null;
  };

  const getInitials = () => {
    if (isCompany && profile.companyName) {
      return profile.companyName.slice(0, 2).toUpperCase();
    }
    if (!isCompany && profile.firstName && profile.lastName) {
      return `${profile.firstName[0]}${profile.lastName[0]}`.toUpperCase();
    }
    return isCompany ? "CO" : "JD";
  };

  const getDisplayName = () => {
    if (isCompany) return profile.companyName || "Company Name";
    return profile.fullName || "Your Name";
  };

  const getTitle = () => {
    if (isCompany) return profile.industry || "Company";
    return profile.title || "Professional";
  };

  const SectionHeader = ({ icon: Icon, title, sectionEditing, onAdd }) => (
    <div className="flex items-center justify-between mb-5">
      <div className="flex items-center gap-2.5">
        <div className="p-1.5 rounded-lg bg-primary/10 text-primary"><Icon className="w-4 h-4" /></div>
        <h3 className="font-semibold">{title}</h3>
      </div>
      {sectionEditing && onAdd && (
        <Button variant="ghost" size="sm" onClick={onAdd} className="h-8 px-2">
          <Plus className="w-4 h-4 mr-1" />Add
        </Button>
      )}
    </div>
  );

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <Loader2 className="w-12 h-12 animate-spin text-primary mx-auto" />
          <p className="mt-4 text-muted-foreground">Loading profile...</p>
        </div>
      </div>
    );
  }

  // Render sidebar based on role
  const renderSidebar = () => {
    if (isCandidate) {
      return (
        <CandidateSidebar
          isCollapsed={isSidebarCollapsed}
          onToggleCollapse={toggleSidebarCollapse}
          isMobile={false}
          onMobileClose={() => setIsMobileSidebarOpen(false)}
        />
      );
    } else if (isCompany) {
      return (
        <CompanySidebar
          isCollapsed={isSidebarCollapsed}
          onToggleCollapse={toggleSidebarCollapse}
          isMobile={false}
          onMobileClose={() => setIsMobileSidebarOpen(false)}
        />
      );
    }
    return null;
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-background via-background to-primary/5 flex">
      {/* Render sidebar on the left */}
      {renderSidebar()}

      {/* Main content area with margin for sidebar */}
      <main
        className={`
          flex-1 transition-all duration-300
          ${!isSidebarCollapsed ? "lg:ml-64" : "lg:ml-20"}
        `}
      >
        {/* Cover Image */}
        <div className="relative h-48 md:h-64 w-full group">
          {profile.coverImage ? (
            <img src={profile.coverImage} alt="Cover" className="w-full h-full object-cover" />
          ) : (
            <div className="w-full h-full bg-gradient-to-r from-primary/20 via-primary/10 to-secondary/20" />
          )}
        </div>

        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 -mt-16 pb-12">
          {/* Header Card */}
          <div className="bg-card rounded-2xl border shadow-xl overflow-hidden mb-8">
            <div className="p-6 flex flex-col md:flex-row gap-6 items-start md:items-center">
              <div className="relative">
                <Avatar className="w-24 h-24 ring-4 ring-background shadow-xl">
                  <AvatarImage src={getAvatarUrl()} />
                  <AvatarFallback className="bg-gradient-to-r from-[#48a3e0] to-[#ff3c00] text-white text-2xl">
                    {getInitials()}
                  </AvatarFallback>
                </Avatar>
                {isOwner && isEditing && (
                  <label className="absolute -bottom-2 -right-2 cursor-pointer">
                    <input type="file" accept="image/*" className="hidden" onChange={handleImageUpload} disabled={isUploading} />
                    <div className="h-8 w-8 rounded-full bg-primary text-white flex items-center justify-center shadow-md hover:bg-primary/90 transition-colors">
                      {isUploading ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Camera className="w-3.5 h-3.5" />}
                    </div>
                  </label>
                )}
              </div>
              
              <div className="flex-1">
                <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                  <div>
                    <h1 className="text-2xl md:text-3xl font-bold">{getDisplayName()}</h1>
                    <p className="text-primary text-sm font-medium mt-1">{getTitle()}</p>
                    <div className="flex items-center gap-1.5 mt-2 text-muted-foreground text-sm">
                      <MapPin className="w-3.5 h-3.5" />
                      {profile.location || "Location not set"}
                    </div>
                  </div>
                  
                  <div className="flex gap-3">
                    <Button
                      variant={isEditing ? "default" : "outline"}
                      onClick={() => isEditing ? handleSave() : setIsEditing(true)}
                      disabled={isSaving}
                    >
                      {isSaving ? <Loader2 className="w-4 h-4 mr-2 animate-spin" /> : isEditing ? <CheckCircle className="w-4 h-4 mr-2" /> : <Edit2 className="w-4 h-4 mr-2" />}
                      {isEditing ? (isSaving ? "Saving..." : "Save Changes") : "Edit Profile"}
                    </Button>
                    {isEditing && (
                      <Button variant="ghost" onClick={handleCancel}>
                        <X className="w-4 h-4 mr-2" />Cancel
                      </Button>
                    )}
                  </div>
                </div>
              </div>
            </div>
            
            {!isEditing && profileCompletion() < 100 && (
              <div className="px-6 pb-6">
                <div className="bg-muted/30 rounded-lg p-4">
                  <div className="flex justify-between text-sm mb-2">
                    <span className="font-medium">Profile Completion</span>
                    <span className="text-primary font-medium">{profileCompletion()}%</span>
                  </div>
                  <Progress value={profileCompletion()} className="h-2" />
                </div>
              </div>
            )}
          </div>

          {/* Main Content Tabs */}
          <div className="bg-card rounded-2xl border shadow-xl overflow-hidden">
            <Tabs defaultValue="about" className="w-full">
              <div className="px-6 pt-6 border-b">
                <TabsList className="bg-transparent h-auto p-0 gap-6">
                  <TabsTrigger value="about" className="data-[state=active]:border-primary data-[state=active]:text-primary rounded-none border-b-2 border-transparent px-0 pb-3">
                    About
                  </TabsTrigger>
                  {isCandidate && (
                    <>
                      <TabsTrigger value="skills" className="data-[state=active]:border-primary data-[state=active]:text-primary rounded-none border-b-2 border-transparent px-0 pb-3">
                        Skills
                      </TabsTrigger>
                      <TabsTrigger value="experience" className="data-[state=active]:border-primary data-[state=active]:text-primary rounded-none border-b-2 border-transparent px-0 pb-3">
                        Experience
                      </TabsTrigger>
                      <TabsTrigger value="education" className="data-[state=active]:border-primary data-[state=active]:text-primary rounded-none border-b-2 border-transparent px-0 pb-3">
                        Education
                      </TabsTrigger>
                      <TabsTrigger
                        value="ai-score"
                        onClick={fetchAiScore}
                        className="data-[state=active]:border-primary data-[state=active]:text-primary rounded-none border-b-2 border-transparent px-0 pb-3 flex items-center gap-1.5"
                      >
                        <Bot className="w-3.5 h-3.5" />
                        AI Score
                      </TabsTrigger>
                    </>
                  )}
                </TabsList>
              </div>

              {/* Rest of the tabs content remains the same */}
              <TabsContent value="about" className="p-6 space-y-6">
                {/* Bio/Description */}
                <div>
                  <h3 className="font-semibold mb-3">{isCompany ? "Company Description" : "Bio"}</h3>
                  {isEditing ? (
                    <Textarea 
                      value={isCompany ? profile.description : profile.bio} 
                      onChange={(e) => setProfile(prev => ({ ...prev, [isCompany ? "description" : "bio"]: e.target.value }))}
                      rows={5} 
                      placeholder={isCompany ? "Describe your company..." : "Tell us about yourself..."}
                    />
                  ) : (
                    <p className="text-muted-foreground">{isCompany ? profile.description : profile.bio || "No information provided yet."}</p>
                  )}
                </div>

                {/* Contact Information */}
                <div className="grid md:grid-cols-2 gap-5">
                  <div>
                    <Label className="text-xs">Email</Label>
                    {isEditing ? (
                      <Input value={contactInfo.email} onChange={(e) => setContactInfo({...contactInfo, email: e.target.value})} className="mt-1.5" />
                    ) : (
                      <p className="mt-1.5">{contactInfo.email || "Not set"}</p>
                    )}
                  </div>
                  <div>
                    <Label className="text-xs">Phone</Label>
                    {isEditing ? (
                      <Input value={contactInfo.phone} onChange={(e) => setContactInfo({...contactInfo, phone: e.target.value})} className="mt-1.5" />
                    ) : (
                      <p className="mt-1.5">{contactInfo.phone || "Not set"}</p>
                    )}
                  </div>
                </div>

                <div className="grid md:grid-cols-2 gap-5">
                  <div>
                    <Label className="text-xs">Location</Label>
                    {isEditing ? (
                      <Input value={profile.location} onChange={(e) => setProfile(prev => ({ ...prev, location: e.target.value }))} className="mt-1.5" />
                    ) : (
                      <p className="mt-1.5">{profile.location || "Not set"}</p>
                    )}
                  </div>
                  <div>
                    <Label className="text-xs">Website</Label>
                    {isEditing ? (
                      <Input value={profile.website} onChange={(e) => setProfile(prev => ({ ...prev, website: e.target.value }))} className="mt-1.5" placeholder="https://..." />
                    ) : (
                      profile.website && <a href={profile.website} target="_blank" rel="noopener noreferrer" className="mt-1.5 text-primary inline-block">{profile.website}</a>
                    )}
                  </div>
                </div>

                {/* Social Links */}
                <div className="grid md:grid-cols-2 gap-5">
                  <div>
                    <Label className="text-xs">LinkedIn</Label>
                    {isEditing ? (
                      <Input value={contactInfo.linkedin} onChange={(e) => setContactInfo({...contactInfo, linkedin: e.target.value})} className="mt-1.5" placeholder="https://linkedin.com/in/..." />
                    ) : (
                      contactInfo.linkedin && <a href={contactInfo.linkedin} target="_blank" rel="noopener noreferrer" className="mt-1.5 text-primary inline-block">{contactInfo.linkedin}</a>
                    )}
                  </div>
                  {isCandidate && (
                    <div>
                      <Label className="text-xs">GitHub</Label>
                      {isEditing ? (
                        <Input value={contactInfo.github} onChange={(e) => setContactInfo({...contactInfo, github: e.target.value})} className="mt-1.5" placeholder="https://github.com/..." />
                      ) : (
                        contactInfo.github && <a href={contactInfo.github} target="_blank" rel="noopener noreferrer" className="mt-1.5 text-primary inline-block">{contactInfo.github}</a>
                      )}
                    </div>
                  )}
                  {isCompany && (
                    <div>
                      <Label className="text-xs">Twitter/X</Label>
                      {isEditing ? (
                        <Input value={contactInfo.twitter} onChange={(e) => setContactInfo({...contactInfo, twitter: e.target.value})} className="mt-1.5" placeholder="https://twitter.com/..." />
                      ) : (
                        contactInfo.twitter && <a href={contactInfo.twitter} target="_blank" rel="noopener noreferrer" className="mt-1.5 text-primary inline-block">{contactInfo.twitter}</a>
                      )}
                    </div>
                  )}
                </div>

                {/* Company-specific fields */}
                {isCompany && (
                  <div className="grid md:grid-cols-2 gap-5">
                    <div>
                      <Label className="text-xs">Industry</Label>
                      {isEditing ? (
                        <Input value={profile.industry} onChange={(e) => setProfile(prev => ({ ...prev, industry: e.target.value }))} className="mt-1.5" />
                      ) : (
                        <p className="mt-1.5">{profile.industry || "Not set"}</p>
                      )}
                    </div>
                    <div>
                      <Label className="text-xs">Company Size</Label>
                      {isEditing ? (
                        <Input value={profile.size} onChange={(e) => setProfile(prev => ({ ...prev, size: e.target.value }))} className="mt-1.5" />
                      ) : (
                        <p className="mt-1.5">{profile.size || "Not set"}</p>
                      )}
                    </div>
                    <div>
                      <Label className="text-xs">Founded Year</Label>
                      {isEditing ? (
                        <Input value={profile.foundedYear} onChange={(e) => setProfile(prev => ({ ...prev, foundedYear: e.target.value }))} className="mt-1.5" />
                      ) : (
                        <p className="mt-1.5">{profile.foundedYear || "Not set"}</p>
                      )}
                    </div>
                    <div>
                      <Label className="text-xs">Employees Count</Label>
                      {isEditing ? (
                        <Input value={profile.employeesCount} onChange={(e) => setProfile(prev => ({ ...prev, employeesCount: e.target.value }))} className="mt-1.5" />
                      ) : (
                        <p className="mt-1.5">{profile.employeesCount || "Not set"}</p>
                      )}
                    </div>
                  </div>
                )}
              </TabsContent>

              {isCandidate && (
                <>
                  <TabsContent value="skills" className="p-6">
                    <div className="flex flex-wrap gap-2.5">
                      {skills.map((skill) => (
                        <Badge key={skill} variant="secondary" className="px-3.5 py-1.5 text-sm rounded-full">
                          {skill}
                          {isEditing && (
                            <button onClick={() => removeSkill(skill)} className="ml-2 hover:text-destructive">
                              <X className="w-3 h-3" />
                            </button>
                          )}
                        </Badge>
                      ))}
                    </div>
                    {isEditing && (
                      <div className="flex gap-2 mt-5">
                        <Input 
                          placeholder="Add a new skill..." 
                          value={newSkill} 
                          onChange={(e) => setNewSkill(e.target.value)} 
                          onKeyDown={(e) => e.key === "Enter" && addSkill()} 
                        />
                        <Button onClick={addSkill} variant="outline">
                          <Plus className="w-4 h-4 mr-1" />Add
                        </Button>
                      </div>
                    )}
                  </TabsContent>

                  <TabsContent value="experience" className="p-6">
                    {experiences.map((exp) => (
                      <div key={exp.id} className="mb-4 p-4 border rounded-lg">
                        {isEditing ? (
                          <div className="space-y-2">
                            <Input placeholder="Job Title" value={exp.titre} onChange={(e) => updateExperience(exp.id, "titre", e.target.value)} />
                            <Input placeholder="Company" value={exp.entreprise} onChange={(e) => updateExperience(exp.id, "entreprise", e.target.value)} />
                            <div className="grid grid-cols-2 gap-2">
                              <Input placeholder="Start Date" value={exp.dateDebut} onChange={(e) => updateExperience(exp.id, "dateDebut", e.target.value)} type="month" />
                              <Input placeholder="End Date" value={exp.dateFin} onChange={(e) => updateExperience(exp.id, "dateFin", e.target.value)} type="month" />
                            </div>
                            <Textarea placeholder="Description" value={exp.description} onChange={(e) => updateExperience(exp.id, "description", e.target.value)} rows={2} />
                            <Button variant="ghost" size="sm" onClick={() => removeExperience(exp.id)} className="text-destructive">
                              <Trash2 className="w-4 h-4 mr-1" />Remove
                            </Button>
                          </div>
                        ) : (
                          <>
                            <h4 className="font-semibold">{exp.titre}</h4>
                            <p className="text-primary text-sm">{exp.entreprise}</p>
                            <p className="text-xs text-muted-foreground">{exp.dateDebut} - {exp.dateFin || 'Present'}</p>
                            <p className="text-sm mt-2">{exp.description}</p>
                          </>
                        )}
                      </div>
                    ))}
                    {isEditing && (
                      <Button variant="outline" onClick={addExperience} className="w-full">
                        <Plus className="w-4 h-4 mr-1" />Add Experience
                      </Button>
                    )}
                    {!isEditing && experiences.length === 0 && (
                      <p className="text-center text-muted-foreground py-8">No work experience added yet.</p>
                    )}
                  </TabsContent>

                  <TabsContent value="education" className="p-6">
                    {education.map((edu) => (
                      <div key={edu.id} className="mb-4 p-4 border rounded-lg">
                        {isEditing ? (
                          <div className="space-y-2">
                            <Input placeholder="Degree" value={edu.diplome} onChange={(e) => updateEducation(edu.id, "diplome", e.target.value)} />
                            <Input placeholder="School" value={edu.etablissement} onChange={(e) => updateEducation(edu.id, "etablissement", e.target.value)} />
                            <Input placeholder="Year" value={edu.anneeObtention} onChange={(e) => updateEducation(edu.id, "anneeObtention", e.target.value)} />
                            <Textarea placeholder="Description" value={edu.description} onChange={(e) => updateEducation(edu.id, "description", e.target.value)} rows={2} />
                            <Button variant="ghost" size="sm" onClick={() => removeEducation(edu.id)} className="text-destructive">
                              <Trash2 className="w-4 h-4 mr-1" />Remove
                            </Button>
                          </div>
                        ) : (
                          <>
                            <h4 className="font-semibold">{edu.diplome}</h4>
                            <p className="text-primary text-sm">{edu.etablissement}</p>
                            <p className="text-xs text-muted-foreground">{edu.anneeObtention}</p>
                            {edu.description && <p className="text-sm mt-2">{edu.description}</p>}
                          </>
                        )}
                      </div>
                    ))}
                    {isEditing && (
                      <Button variant="outline" onClick={addEducation} className="w-full">
                        <Plus className="w-4 h-4 mr-1" />Add Education
                      </Button>
                    )}
                    {!isEditing && education.length === 0 && (
                      <p className="text-center text-muted-foreground py-8">No education added yet.</p>
                    )}
                  </TabsContent>

                  {/* ── AI Score Tab ─────────────────────────────────────────── */}
                  <TabsContent value="ai-score" className="p-6 space-y-6">
                    {/* Loading */}
                    {aiScoreLoading && (
                      <div className="flex flex-col items-center justify-center py-16 gap-4">
                        <div className="w-14 h-14 rounded-full bg-primary/10 flex items-center justify-center">
                          <Loader2 className="w-7 h-7 animate-spin text-primary" />
                        </div>
                        <p className="text-muted-foreground text-sm">Analysing your profile with AI…</p>
                      </div>
                    )}

                    {/* Error */}
                    {!aiScoreLoading && aiScoreError && (
                      <div className="flex flex-col items-center justify-center py-12 gap-4 text-center">
                        <AlertCircle className="w-10 h-10 text-destructive" />
                        <p className="text-sm text-destructive">{aiScoreError}</p>
                        <Button variant="outline" onClick={fetchAiScore}>Retry</Button>
                      </div>
                    )}

                    {/* Empty state — never fetched yet */}
                    {!aiScoreLoading && !aiScoreError && !aiScore && (
                      <div className="flex flex-col items-center justify-center py-16 gap-4 text-center">
                        <div className="w-16 h-16 rounded-full bg-primary/10 flex items-center justify-center">
                          <Bot className="w-8 h-8 text-primary" />
                        </div>
                        <div>
                          <h3 className="font-semibold text-lg">AI Profile Score</h3>
                          <p className="text-muted-foreground text-sm mt-1 max-w-xs">
                            Get an instant AI-powered score of your profile and matched job offers.
                          </p>
                        </div>
                        <Button onClick={fetchAiScore} className="bg-gradient-to-r from-primary to-secondary text-white">
                          <Sparkles className="w-4 h-4 mr-2" />Analyse My Profile
                        </Button>
                      </div>
                    )}

                    {/* Results */}
                    {!aiScoreLoading && !aiScoreError && aiScore && (
                      <>
                        {/* Overall Score ring */}
                        <div className="flex flex-col items-center gap-2 py-4">
                          <div className="relative w-32 h-32">
                            <svg viewBox="0 0 120 120" className="w-full h-full -rotate-90">
                              <circle cx="60" cy="60" r="52" fill="none" stroke="currentColor" className="text-muted/30" strokeWidth="10" />
                              <circle
                                cx="60" cy="60" r="52"
                                fill="none"
                                stroke={aiScore.overall_score >= 70 ? "#00b37e" : aiScore.overall_score >= 45 ? "#f59e0b" : "#ef4444"}
                                strokeWidth="10"
                                strokeLinecap="round"
                                strokeDasharray={`${(aiScore.overall_score / 100) * 326.7} 326.7`}
                              />
                            </svg>
                            <div className="absolute inset-0 flex flex-col items-center justify-center">
                              <span className="text-3xl font-bold">{aiScore.overall_score}</span>
                              <span className="text-xs text-muted-foreground">/ 100</span>
                            </div>
                          </div>
                          <p className="font-semibold text-lg">
                            {aiScore.overall_score >= 80 ? "🏆 Excellent Profile"
                             : aiScore.overall_score >= 60 ? "👍 Good Profile"
                             : aiScore.overall_score >= 40 ? "⚡ Needs Improvement"
                             : "🔧 Incomplete Profile"}
                          </p>
                          <Button variant="outline" size="sm" onClick={fetchAiScore}>
                            <TrendingUp className="w-3.5 h-3.5 mr-1.5" />Refresh Score
                          </Button>
                        </div>

                        {/* Section scores */}
                        <div className="space-y-3">
                          <h4 className="font-semibold text-sm text-muted-foreground uppercase tracking-wide">Section Breakdown</h4>
                          {[
                            { label: "Completeness", key: "completeness", icon: CheckCircle2 },
                            { label: "Skills",       key: "skills",       icon: Zap },
                            { label: "Experience",   key: "experience",   icon: Briefcase },
                            { label: "Education",    key: "education",    icon: GraduationCap },
                          ].map(({ label, key, icon: Icon }) => {
                            const val = aiScore.section_scores[key] ?? 0;
                            const color = val >= 70 ? "bg-green-500" : val >= 45 ? "bg-amber-400" : "bg-red-400";
                            return (
                              <div key={key}>
                                <div className="flex justify-between text-sm mb-1">
                                  <span className="flex items-center gap-1.5 font-medium">
                                    <Icon className="w-3.5 h-3.5 text-primary" />{label}
                                  </span>
                                  <span className="font-semibold">{val}%</span>
                                </div>
                                <div className="h-2 bg-muted rounded-full overflow-hidden">
                                  <div className={`h-full rounded-full transition-all duration-700 ${color}`} style={{ width: `${val}%` }} />
                                </div>
                              </div>
                            );
                          })}
                        </div>

                        {/* Checklist */}
                        {aiScore.completeness_fields && (
                          <div className="space-y-2">
                            <h4 className="font-semibold text-sm text-muted-foreground uppercase tracking-wide">Profile Checklist</h4>
                            <div className="grid grid-cols-2 gap-2">
                              {Object.entries(aiScore.completeness_fields).map(([field, done]) => (
                                <div key={field} className={`flex items-center gap-2 text-sm px-3 py-2 rounded-lg ${done ? "bg-green-50 text-green-700" : "bg-muted/40 text-muted-foreground"}`}>
                                  {done
                                    ? <CheckCircle2 className="w-3.5 h-3.5 flex-shrink-0 text-green-500" />
                                    : <AlertCircle  className="w-3.5 h-3.5 flex-shrink-0 text-amber-400" />
                                  }
                                  {field}
                                </div>
                              ))}
                            </div>
                          </div>
                        )}

                        {/* Tips */}
                        {aiScore.tips?.length > 0 && (
                          <div className="space-y-2">
                            <h4 className="font-semibold text-sm text-muted-foreground uppercase tracking-wide">💡 Suggestions</h4>
                            <ul className="space-y-2">
                              {aiScore.tips.map((tip, i) => (
                                <li key={i} className="flex items-start gap-2 text-sm bg-primary/5 rounded-lg px-3 py-2.5">
                                  <Sparkles className="w-3.5 h-3.5 text-primary mt-0.5 flex-shrink-0" />
                                  {tip}
                                </li>
                              ))}
                            </ul>
                          </div>
                        )}

                        {/* Matched Jobs */}
                        {aiScore.matched_jobs?.length > 0 && (
                          <div className="space-y-3">
                            <h4 className="font-semibold text-sm text-muted-foreground uppercase tracking-wide">🎯 Matched Jobs</h4>
                            {aiScore.matched_jobs.map((job) => (
                              <div key={job.id} className="border border-border rounded-xl p-4 hover:border-primary/40 hover:shadow-sm transition-all">
                                <div className="flex items-start justify-between gap-3">
                                  <div className="flex-1 min-w-0">
                                    <p className="font-semibold truncate">{job.title}</p>
                                    <p className="text-sm text-muted-foreground">{job.company} · {job.location} · {job.contract}</p>
                                    {job.matched_skills?.length > 0 && (
                                      <div className="flex flex-wrap gap-1 mt-2">
                                        {job.matched_skills.slice(0, 5).map((s) => (
                                          <span key={s} className="text-[11px] bg-primary/10 text-primary rounded-full px-2 py-0.5">{s}</span>
                                        ))}
                                      </div>
                                    )}
                                  </div>
                                  <div className="text-right flex-shrink-0">
                                    <div
                                      className="text-2xl font-bold"
                                      style={{ color: job.score >= 70 ? "#00b37e" : job.score >= 40 ? "#f59e0b" : "#ef4444" }}
                                    >
                                      {job.score}%
                                    </div>
                                    <p className="text-xs text-muted-foreground">match</p>
                                  </div>
                                </div>
                              </div>
                            ))}
                          </div>
                        )}
                      </>
                    )}
                  </TabsContent>
                </>
              )}
            </Tabs>
          </div>
        </div>
      </main>
    </div>
  );
};

export default ProfilePage;