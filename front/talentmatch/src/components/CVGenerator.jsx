// src/components/CVGenerator.jsx
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Download, Sparkles, Eye, FileText, Plus, Trash2, Loader2, Edit2, Save, X } from "lucide-react";
import { toast } from "sonner";

const CVGenerator = () => {
  const [previewOpen, setPreviewOpen] = useState(false);
  const [generating, setGenerating] = useState(false);
  const [activeSection, setActiveSection] = useState("personal");
  const [editingExperience, setEditingExperience] = useState(null);
  const [editingEducation, setEditingEducation] = useState(null);
  
  const [formData, setFormData] = useState({
    fullName: "John Doe",
    title: "Senior Full Stack Developer",
    email: "john.doe@email.com",
    phone: "+33 6 12 34 56 78",
    location: "Paris, France",
    website: "johndoe.com",
    linkedin: "linkedin.com/in/johndoe",
    summary: "Experienced Full Stack Developer with 6+ years of expertise in building scalable web applications. Passionate about React, Node.js, and cloud technologies.",
    skills: ["React", "TypeScript", "Node.js", "Python", "Docker", "PostgreSQL"],
    languages: [
      { name: "English", level: "Fluent" },
      { name: "French", level: "Native" }
    ],
    experience: [
      { 
        id: 1,
        company: "TechCorp", 
        position: "Senior Developer", 
        period: "2021-Present", 
        description: "Led frontend team, implemented microservices architecture.",
        achievements: ["Improved performance by 40%", "Mentored 5 junior developers"]
      },
      { 
        id: 2,
        company: "StartupLab", 
        position: "Full Stack Developer", 
        period: "2018-2021", 
        description: "Developed full-stack applications using React and Node.js.",
        achievements: ["Launched 3 major features", "Reduced bug rate by 25%"]
      }
    ],
    education: [
      { 
        id: 1,
        degree: "Master in Computer Science", 
        school: "University of Paris", 
        year: "2018",
        description: "Specialized in Web Technologies and Cloud Computing"
      }
    ],
    certifications: [
      { name: "AWS Certified Developer", year: "2023" },
      { name: "React Advanced", year: "2022" }
    ],
    projects: [
      {
        name: "E-commerce Platform",
        description: "Full-stack application with React and Node.js",
        technologies: ["React", "Node.js", "MongoDB"],
        link: "github.com/project"
      }
    ]
  });

  const [newSkill, setNewSkill] = useState("");
  const [newLanguage, setNewLanguage] = useState({ name: "", level: "" });
  const [newCertification, setNewCertification] = useState({ name: "", year: "" });
  const [newProject, setNewProject] = useState({ name: "", description: "", technologies: "", link: "" });
  const [tempExperience, setTempExperience] = useState({ company: "", position: "", period: "", description: "", achievements: [] });
  const [tempEducation, setTempEducation] = useState({ degree: "", school: "", year: "", description: "" });

  // Skills Management
  const addSkill = () => {
    if (newSkill && !formData.skills.includes(newSkill)) {
      setFormData({ ...formData, skills: [...formData.skills, newSkill] });
      setNewSkill("");
      toast.success("Skill added!");
    }
  };

  const removeSkill = (skill) => {
    setFormData({ ...formData, skills: formData.skills.filter(s => s !== skill) });
    toast.success("Skill removed!");
  };

  // Languages Management
  const addLanguage = () => {
    if (newLanguage.name && newLanguage.level) {
      setFormData({ ...formData, languages: [...formData.languages, newLanguage] });
      setNewLanguage({ name: "", level: "" });
      toast.success("Language added!");
    }
  };

  const removeLanguage = (index) => {
    const updatedLanguages = formData.languages.filter((_, i) => i !== index);
    setFormData({ ...formData, languages: updatedLanguages });
    toast.success("Language removed!");
  };

  // Experience Management
  const addExperience = () => {
    if (tempExperience.company && tempExperience.position) {
      const newExp = {
        id: Date.now(),
        ...tempExperience,
        achievements: tempExperience.achievements.filter(a => a)
      };
      setFormData({
        ...formData,
        experience: [...formData.experience, newExp]
      });
      setTempExperience({ company: "", position: "", period: "", description: "", achievements: [] });
      setEditingExperience(null);
      toast.success("Experience added!");
    }
  };

  const updateExperience = () => {
    if (editingExperience && tempExperience.company) {
      const updatedExperiences = formData.experience.map(exp =>
        exp.id === editingExperience ? { ...exp, ...tempExperience } : exp
      );
      setFormData({ ...formData, experience: updatedExperiences });
      setTempExperience({ company: "", position: "", period: "", description: "", achievements: [] });
      setEditingExperience(null);
      toast.success("Experience updated!");
    }
  };

  const editExperience = (exp) => {
    setEditingExperience(exp.id);
    setTempExperience(exp);
  };

  const removeExperience = (id) => {
    setFormData({
      ...formData,
      experience: formData.experience.filter(exp => exp.id !== id)
    });
    toast.success("Experience removed!");
  };

  const addAchievement = () => {
    setTempExperience({
      ...tempExperience,
      achievements: [...tempExperience.achievements, ""]
    });
  };

  const updateAchievement = (index, value) => {
    const updatedAchievements = [...tempExperience.achievements];
    updatedAchievements[index] = value;
    setTempExperience({ ...tempExperience, achievements: updatedAchievements });
  };

  const removeAchievement = (index) => {
    const updatedAchievements = tempExperience.achievements.filter((_, i) => i !== index);
    setTempExperience({ ...tempExperience, achievements: updatedAchievements });
  };

  // Education Management
  const addEducation = () => {
    if (tempEducation.degree && tempEducation.school) {
      const newEdu = {
        id: Date.now(),
        ...tempEducation
      };
      setFormData({
        ...formData,
        education: [...formData.education, newEdu]
      });
      setTempEducation({ degree: "", school: "", year: "", description: "" });
      setEditingEducation(null);
      toast.success("Education added!");
    }
  };

  const updateEducation = () => {
    if (editingEducation && tempEducation.degree) {
      const updatedEducations = formData.education.map(edu =>
        edu.id === editingEducation ? { ...edu, ...tempEducation } : edu
      );
      setFormData({ ...formData, education: updatedEducations });
      setTempEducation({ degree: "", school: "", year: "", description: "" });
      setEditingEducation(null);
      toast.success("Education updated!");
    }
  };

  const editEducation = (edu) => {
    setEditingEducation(edu.id);
    setTempEducation(edu);
  };

  const removeEducation = (id) => {
    setFormData({
      ...formData,
      education: formData.education.filter(edu => edu.id !== id)
    });
    toast.success("Education removed!");
  };

  // Certifications Management
  const addCertification = () => {
    if (newCertification.name && newCertification.year) {
      setFormData({
        ...formData,
        certifications: [...formData.certifications, newCertification]
      });
      setNewCertification({ name: "", year: "" });
      toast.success("Certification added!");
    }
  };

  const removeCertification = (index) => {
    const updatedCertifications = formData.certifications.filter((_, i) => i !== index);
    setFormData({ ...formData, certifications: updatedCertifications });
    toast.success("Certification removed!");
  };

  // Projects Management
  const addProject = () => {
    if (newProject.name) {
      const technologies = newProject.technologies.split(',').map(tech => tech.trim());
      setFormData({
        ...formData,
        projects: [...formData.projects, { ...newProject, technologies }]
      });
      setNewProject({ name: "", description: "", technologies: "", link: "" });
      toast.success("Project added!");
    }
  };

  const removeProject = (index) => {
    const updatedProjects = formData.projects.filter((_, i) => i !== index);
    setFormData({ ...formData, projects: updatedProjects });
    toast.success("Project removed!");
  };

  // AI Enhancement
  const handleAIEnhance = () => {
    setGenerating(true);
    setTimeout(() => {
      setFormData({
        ...formData,
        summary: "Award-winning Full Stack Developer with 6+ years of experience delivering high-impact solutions. Expert in React, Node.js, and cloud architecture. Proven track record of leading teams and optimizing performance. Passionate about creating scalable, user-centric applications that drive business growth.",
        skills: [...new Set([...formData.skills, "GraphQL", "AWS", "Docker", "Kubernetes"])],
      });
      setGenerating(false);
      toast.success("AI has enhanced your CV!");
    }, 2000);
  };

  // Export to PDF (simulated)
  const handleDownload = () => {
    toast.success("CV downloaded successfully! (PDF generation would happen here)");
    // In a real app, you would use a library like jsPDF or react-pdf
  };

  // Form Sections
  const sections = [
    { id: "personal", label: "Personal Info", icon: "👤" },
    { id: "summary", label: "Summary", icon: "📝" },
    { id: "skills", label: "Skills", icon: "💪" },
    { id: "experience", label: "Experience", icon: "💼" },
    { id: "education", label: "Education", icon: "🎓" },
    { id: "certifications", label: "Certifications", icon: "📜" },
    { id: "projects", label: "Projects", icon: "🚀" },
    { id: "languages", label: "Languages", icon: "🌐" },
  ];

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 to-gray-100 dark:from-gray-900 dark:to-gray-950 py-8">
      <div className="container mx-auto px-4 max-w-7xl">
        {/* Header */}
        <div className="text-center mb-8">
          <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-gradient-to-r from-blue-500/10 to-orange-500/10 mb-4 backdrop-blur-sm">
            <Sparkles className="w-4 h-4 text-blue-500" />
            <span className="text-sm font-medium bg-gradient-to-r from-blue-600 to-orange-600 bg-clip-text text-transparent">
              AI-Powered CV Generator
            </span>
          </div>
          <h1 className="text-4xl font-bold bg-gradient-to-r from-gray-900 to-gray-600 dark:from-gray-100 dark:to-gray-400 bg-clip-text text-transparent mb-2">
            Create Your Professional CV
          </h1>
          <p className="text-muted-foreground">Let AI help you craft the perfect CV in minutes</p>
        </div>

        <div className="grid lg:grid-cols-3 gap-8">
          {/* Form Navigation */}
          <div className="lg:col-span-1">
            <div className="bg-white dark:bg-gray-800 rounded-2xl border border-gray-200 dark:border-gray-700 shadow-lg sticky top-24">
              <div className="p-4 border-b border-gray-200 dark:border-gray-700">
                <h2 className="font-semibold text-lg">CV Sections</h2>
              </div>
              <div className="p-4 space-y-2">
                {sections.map((section) => (
                  <button
                    key={section.id}
                    onClick={() => setActiveSection(section.id)}
                    className={`w-full text-left px-4 py-3 rounded-xl transition-all duration-200 flex items-center gap-3 ${
                      activeSection === section.id
                        ? "bg-gradient-to-r from-blue-500 to-orange-500 text-white shadow-md"
                        : "hover:bg-gray-100 dark:hover:bg-gray-700"
                    }`}
                  >
                    <span className="text-xl">{section.icon}</span>
                    <span className="font-medium">{section.label}</span>
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* Form */}
          <div className="lg:col-span-2 space-y-6">
            {/* Personal Information Section */}
            {activeSection === "personal" && (
              <div className="bg-white dark:bg-gray-800 rounded-2xl border border-gray-200 dark:border-gray-700 p-6 shadow-lg">
                <h2 className="font-semibold text-lg mb-4 flex items-center gap-2">
                  <span>👤</span> Personal Information
                </h2>
                <div className="grid gap-4">
                  <div className="grid md:grid-cols-2 gap-4">
                    <div>
                      <Label>Full Name *</Label>
                      <Input 
                        value={formData.fullName} 
                        onChange={(e) => setFormData({ ...formData, fullName: e.target.value })} 
                        className="mt-1"
                        placeholder="John Doe"
                      />
                    </div>
                    <div>
                      <Label>Professional Title *</Label>
                      <Input 
                        value={formData.title} 
                        onChange={(e) => setFormData({ ...formData, title: e.target.value })} 
                        className="mt-1"
                        placeholder="Senior Full Stack Developer"
                      />
                    </div>
                  </div>
                  <div className="grid md:grid-cols-2 gap-4">
                    <div>
                      <Label>Email *</Label>
                      <Input 
                        type="email"
                        value={formData.email} 
                        onChange={(e) => setFormData({ ...formData, email: e.target.value })} 
                        className="mt-1"
                        placeholder="john@example.com"
                      />
                    </div>
                    <div>
                      <Label>Phone</Label>
                      <Input 
                        value={formData.phone} 
                        onChange={(e) => setFormData({ ...formData, phone: e.target.value })} 
                        className="mt-1"
                        placeholder="+33 6 12 34 56 78"
                      />
                    </div>
                  </div>
                  <div className="grid md:grid-cols-2 gap-4">
                    <div>
                      <Label>Location</Label>
                      <Input 
                        value={formData.location} 
                        onChange={(e) => setFormData({ ...formData, location: e.target.value })} 
                        className="mt-1"
                        placeholder="Paris, France"
                      />
                    </div>
                    <div>
                      <Label>Website</Label>
                      <Input 
                        value={formData.website} 
                        onChange={(e) => setFormData({ ...formData, website: e.target.value })} 
                        className="mt-1"
                        placeholder="johndoe.com"
                      />
                    </div>
                  </div>
                  <div>
                    <Label>LinkedIn</Label>
                    <Input 
                      value={formData.linkedin} 
                      onChange={(e) => setFormData({ ...formData, linkedin: e.target.value })} 
                      className="mt-1"
                      placeholder="linkedin.com/in/johndoe"
                    />
                  </div>
                </div>
              </div>
            )}

            {/* Summary Section */}
            {activeSection === "summary" && (
              <div className="bg-white dark:bg-gray-800 rounded-2xl border border-gray-200 dark:border-gray-700 p-6 shadow-lg">
                <h2 className="font-semibold text-lg mb-4 flex items-center gap-2">
                  <span>📝</span> Professional Summary
                </h2>
                <div>
                  <Label>Summary *</Label>
                  <Textarea 
                    rows={6} 
                    value={formData.summary} 
                    onChange={(e) => setFormData({ ...formData, summary: e.target.value })} 
                    className="mt-1 resize-none"
                    placeholder="Write a compelling professional summary..."
                  />
                  <p className="text-xs text-muted-foreground mt-2">
                    Tip: Highlight your key achievements and expertise
                  </p>
                </div>
              </div>
            )}

            {/* Skills Section */}
            {activeSection === "skills" && (
              <div className="bg-white dark:bg-gray-800 rounded-2xl border border-gray-200 dark:border-gray-700 p-6 shadow-lg">
                <h2 className="font-semibold text-lg mb-4 flex items-center gap-2">
                  <span>💪</span> Technical Skills
                </h2>
                <div className="flex flex-wrap gap-2 mb-4">
                  {formData.skills.map((skill) => (
                    <span key={skill} className="px-3 py-1.5 bg-gradient-to-r from-blue-500/10 to-orange-500/10 rounded-full text-sm flex items-center gap-2 border border-gray-200 dark:border-gray-700">
                      {skill}
                      <button onClick={() => removeSkill(skill)} className="text-muted-foreground hover:text-red-500 transition-colors">
                        <Trash2 className="w-3 h-3" />
                      </button>
                    </span>
                  ))}
                </div>
                <div className="flex gap-2">
                  <Input 
                    placeholder="Add skill (e.g., React, Python)..." 
                    value={newSkill} 
                    onChange={(e) => setNewSkill(e.target.value)}
                    onKeyPress={(e) => e.key === 'Enter' && addSkill()}
                  />
                  <Button onClick={addSkill} variant="outline" className="shrink-0">
                    <Plus className="w-4 h-4 mr-2" />
                    Add
                  </Button>
                </div>
              </div>
            )}

            {/* Experience Section */}
            {activeSection === "experience" && (
              <div className="bg-white dark:bg-gray-800 rounded-2xl border border-gray-200 dark:border-gray-700 p-6 shadow-lg">
                <h2 className="font-semibold text-lg mb-4 flex items-center gap-2">
                  <span>💼</span> Work Experience
                </h2>
                
                {/* Experience List */}
                <div className="space-y-4 mb-6">
                  {formData.experience.map((exp) => (
                    <div key={exp.id} className="p-4 bg-gray-50 dark:bg-gray-900 rounded-xl border border-gray-200 dark:border-gray-700">
                      <div className="flex justify-between items-start mb-2">
                        <div>
                          <h3 className="font-semibold">{exp.position}</h3>
                          <p className="text-sm text-gray-600 dark:text-gray-400">{exp.company}</p>
                          <p className="text-xs text-muted-foreground">{exp.period}</p>
                        </div>
                        <div className="flex gap-2">
                          <button
                            onClick={() => editExperience(exp)}
                            className="p-1 hover:bg-gray-200 dark:hover:bg-gray-700 rounded transition-colors"
                          >
                            <Edit2 className="w-4 h-4" />
                          </button>
                          <button
                            onClick={() => removeExperience(exp.id)}
                            className="p-1 hover:bg-red-100 dark:hover:bg-red-900/20 rounded transition-colors text-red-500"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      </div>
                      <p className="text-sm text-muted-foreground mt-2">{exp.description}</p>
                      {exp.achievements && exp.achievements.length > 0 && (
                        <ul className="mt-2 space-y-1">
                          {exp.achievements.map((achievement, idx) => (
                            <li key={idx} className="text-sm text-muted-foreground flex items-start gap-2">
                              <span className="text-blue-500">•</span>
                              {achievement}
                            </li>
                          ))}
                        </ul>
                      )}
                    </div>
                  ))}
                </div>

                {/* Add/Edit Experience Form */}
                <div className="border-t border-gray-200 dark:border-gray-700 pt-4">
                  <h3 className="font-medium mb-3">
                    {editingExperience ? "Edit Experience" : "Add New Experience"}
                  </h3>
                  <div className="space-y-3">
                    <div className="grid md:grid-cols-2 gap-3">
                      <Input
                        placeholder="Company name"
                        value={tempExperience.company}
                        onChange={(e) => setTempExperience({ ...tempExperience, company: e.target.value })}
                      />
                      <Input
                        placeholder="Position"
                        value={tempExperience.position}
                        onChange={(e) => setTempExperience({ ...tempExperience, position: e.target.value })}
                      />
                    </div>
                    <div className="grid md:grid-cols-2 gap-3">
                      <Input
                        placeholder="Period (e.g., 2021-Present)"
                        value={tempExperience.period}
                        onChange={(e) => setTempExperience({ ...tempExperience, period: e.target.value })}
                      />
                    </div>
                    <Textarea
                      placeholder="Description"
                      rows={2}
                      value={tempExperience.description}
                      onChange={(e) => setTempExperience({ ...tempExperience, description: e.target.value })}
                    />
                    
                    {/* Achievements */}
                    <div>
                      <Label className="text-sm">Key Achievements</Label>
                      {tempExperience.achievements.map((achievement, idx) => (
                        <div key={idx} className="flex gap-2 mt-2">
                          <Input
                            placeholder={`Achievement ${idx + 1}`}
                            value={achievement}
                            onChange={(e) => updateAchievement(idx, e.target.value)}
                          />
                          <Button
                            variant="outline"
                            size="sm"
                            onClick={() => removeAchievement(idx)}
                            className="shrink-0"
                          >
                            <Trash2 className="w-3 h-3" />
                          </Button>
                        </div>
                      ))}
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={addAchievement}
                        className="mt-2"
                      >
                        <Plus className="w-3 h-3 mr-1" />
                        Add Achievement
                      </Button>
                    </div>

                    <div className="flex gap-2">
                      <Button 
                        onClick={editingExperience ? updateExperience : addExperience}
                        className="flex-1 bg-gradient-to-r from-blue-500 to-orange-500 hover:from-blue-600 hover:to-orange-600"
                      >
                        <Save className="w-4 h-4 mr-2" />
                        {editingExperience ? "Update Experience" : "Add Experience"}
                      </Button>
                      {(editingExperience || tempExperience.company) && (
                        <Button
                          variant="outline"
                          onClick={() => {
                            setEditingExperience(null);
                            setTempExperience({ company: "", position: "", period: "", description: "", achievements: [] });
                          }}
                        >
                          <X className="w-4 h-4" />
                        </Button>
                      )}
                    </div>
                  </div>
                </div>
              </div>
            )}

            {/* Education Section */}
            {activeSection === "education" && (
              <div className="bg-white dark:bg-gray-800 rounded-2xl border border-gray-200 dark:border-gray-700 p-6 shadow-lg">
                <h2 className="font-semibold text-lg mb-4 flex items-center gap-2">
                  <span>🎓</span> Education
                </h2>
                
                {/* Education List */}
                <div className="space-y-4 mb-6">
                  {formData.education.map((edu) => (
                    <div key={edu.id} className="p-4 bg-gray-50 dark:bg-gray-900 rounded-xl border border-gray-200 dark:border-gray-700">
                      <div className="flex justify-between items-start">
                        <div>
                          <h3 className="font-semibold">{edu.degree}</h3>
                          <p className="text-sm text-gray-600 dark:text-gray-400">{edu.school}</p>
                          <p className="text-xs text-muted-foreground">{edu.year}</p>
                          {edu.description && (
                            <p className="text-sm text-muted-foreground mt-2">{edu.description}</p>
                          )}
                        </div>
                        <div className="flex gap-2">
                          <button
                            onClick={() => editEducation(edu)}
                            className="p-1 hover:bg-gray-200 dark:hover:bg-gray-700 rounded transition-colors"
                          >
                            <Edit2 className="w-4 h-4" />
                          </button>
                          <button
                            onClick={() => removeEducation(edu.id)}
                            className="p-1 hover:bg-red-100 dark:hover:bg-red-900/20 rounded transition-colors text-red-500"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>

                {/* Add/Edit Education Form */}
                <div className="border-t border-gray-200 dark:border-gray-700 pt-4">
                  <h3 className="font-medium mb-3">
                    {editingEducation ? "Edit Education" : "Add New Education"}
                  </h3>
                  <div className="space-y-3">
                    <Input
                      placeholder="Degree (e.g., Bachelor in Computer Science)"
                      value={tempEducation.degree}
                      onChange={(e) => setTempEducation({ ...tempEducation, degree: e.target.value })}
                    />
                    <Input
                      placeholder="School/University"
                      value={tempEducation.school}
                      onChange={(e) => setTempEducation({ ...tempEducation, school: e.target.value })}
                    />
                    <Input
                      placeholder="Year of graduation"
                      value={tempEducation.year}
                      onChange={(e) => setTempEducation({ ...tempEducation, year: e.target.value })}
                    />
                    <Textarea
                      placeholder="Description (optional)"
                      rows={2}
                      value={tempEducation.description}
                      onChange={(e) => setTempEducation({ ...tempEducation, description: e.target.value })}
                    />
                    <div className="flex gap-2">
                      <Button 
                        onClick={editingEducation ? updateEducation : addEducation}
                        className="flex-1 bg-gradient-to-r from-blue-500 to-orange-500 hover:from-blue-600 hover:to-orange-600"
                      >
                        <Save className="w-4 h-4 mr-2" />
                        {editingEducation ? "Update Education" : "Add Education"}
                      </Button>
                      {(editingEducation || tempEducation.degree) && (
                        <Button
                          variant="outline"
                          onClick={() => {
                            setEditingEducation(null);
                            setTempEducation({ degree: "", school: "", year: "", description: "" });
                          }}
                        >
                          <X className="w-4 h-4" />
                        </Button>
                      )}
                    </div>
                  </div>
                </div>
              </div>
            )}

            {/* Certifications Section */}
            {activeSection === "certifications" && (
              <div className="bg-white dark:bg-gray-800 rounded-2xl border border-gray-200 dark:border-gray-700 p-6 shadow-lg">
                <h2 className="font-semibold text-lg mb-4 flex items-center gap-2">
                  <span>📜</span> Certifications
                </h2>
                
                <div className="space-y-2 mb-4">
                  {formData.certifications.map((cert, idx) => (
                    <div key={idx} className="flex justify-between items-center p-3 bg-gray-50 dark:bg-gray-900 rounded-lg">
                      <div>
                        <p className="font-medium">{cert.name}</p>
                        <p className="text-xs text-muted-foreground">{cert.year}</p>
                      </div>
                      <button
                        onClick={() => removeCertification(idx)}
                        className="p-1 hover:bg-red-100 dark:hover:bg-red-900/20 rounded transition-colors text-red-500"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  ))}
                </div>

                <div className="flex gap-2">
                  <Input
                    placeholder="Certification name"
                    value={newCertification.name}
                    onChange={(e) => setNewCertification({ ...newCertification, name: e.target.value })}
                  />
                  <Input
                    placeholder="Year"
                    className="w-24"
                    value={newCertification.year}
                    onChange={(e) => setNewCertification({ ...newCertification, year: e.target.value })}
                  />
                  <Button onClick={addCertification} variant="outline">
                    <Plus className="w-4 h-4" />
                  </Button>
                </div>
              </div>
            )}

            {/* Projects Section */}
            {activeSection === "projects" && (
              <div className="bg-white dark:bg-gray-800 rounded-2xl border border-gray-200 dark:border-gray-700 p-6 shadow-lg">
                <h2 className="font-semibold text-lg mb-4 flex items-center gap-2">
                  <span>🚀</span> Projects
                </h2>
                
                <div className="space-y-4 mb-6">
                  {formData.projects.map((project, idx) => (
                    <div key={idx} className="p-4 bg-gray-50 dark:bg-gray-900 rounded-xl">
                      <div className="flex justify-between items-start mb-2">
                        <div>
                          <h3 className="font-semibold">{project.name}</h3>
                          {project.link && (
                            <a href={`https://${project.link}`} target="_blank" rel="noopener noreferrer" className="text-xs text-blue-500 hover:underline">
                              {project.link}
                            </a>
                          )}
                        </div>
                        <button
                          onClick={() => removeProject(idx)}
                          className="p-1 hover:bg-red-100 dark:hover:bg-red-900/20 rounded transition-colors text-red-500"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                      <p className="text-sm text-muted-foreground mt-1">{project.description}</p>
                      <div className="flex flex-wrap gap-1 mt-2">
                        {project.technologies.map((tech, i) => (
                          <span key={i} className="px-2 py-0.5 bg-blue-100 dark:bg-blue-900/30 text-blue-700 dark:text-blue-300 rounded text-xs">
                            {tech}
                          </span>
                        ))}
                      </div>
                    </div>
                  ))}
                </div>

                <div className="border-t border-gray-200 dark:border-gray-700 pt-4">
                  <h3 className="font-medium mb-3">Add New Project</h3>
                  <div className="space-y-3">
                    <Input
                      placeholder="Project name"
                      value={newProject.name}
                      onChange={(e) => setNewProject({ ...newProject, name: e.target.value })}
                    />
                    <Textarea
                      placeholder="Description"
                      rows={2}
                      value={newProject.description}
                      onChange={(e) => setNewProject({ ...newProject, description: e.target.value })}
                    />
                    <Input
                      placeholder="Technologies (comma-separated, e.g., React, Node.js, MongoDB)"
                      value={newProject.technologies}
                      onChange={(e) => setNewProject({ ...newProject, technologies: e.target.value })}
                    />
                    <Input
                      placeholder="Project link (optional)"
                      value={newProject.link}
                      onChange={(e) => setNewProject({ ...newProject, link: e.target.value })}
                    />
                    <Button onClick={addProject} className="w-full bg-gradient-to-r from-blue-500 to-orange-500">
                      <Plus className="w-4 h-4 mr-2" />
                      Add Project
                    </Button>
                  </div>
                </div>
              </div>
            )}

            {/* Languages Section */}
            {activeSection === "languages" && (
              <div className="bg-white dark:bg-gray-800 rounded-2xl border border-gray-200 dark:border-gray-700 p-6 shadow-lg">
                <h2 className="font-semibold text-lg mb-4 flex items-center gap-2">
                  <span>🌐</span> Languages
                </h2>
                
                <div className="space-y-2 mb-4">
                  {formData.languages.map((lang, idx) => (
                    <div key={idx} className="flex justify-between items-center p-3 bg-gray-50 dark:bg-gray-900 rounded-lg">
                      <div>
                        <p className="font-medium">{lang.name}</p>
                        <p className="text-xs text-muted-foreground">{lang.level}</p>
                      </div>
                      <button
                        onClick={() => removeLanguage(idx)}
                        className="p-1 hover:bg-red-100 dark:hover:bg-red-900/20 rounded transition-colors text-red-500"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  ))}
                </div>

                <div className="flex gap-2">
                  <Input
                    placeholder="Language (e.g., English)"
                    value={newLanguage.name}
                    onChange={(e) => setNewLanguage({ ...newLanguage, name: e.target.value })}
                  />
                  <select
                    className="px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-800"
                    value={newLanguage.level}
                    onChange={(e) => setNewLanguage({ ...newLanguage, level: e.target.value })}
                  >
                    <option value="">Level</option>
                    <option value="Native">Native</option>
                    <option value="Fluent">Fluent</option>
                    <option value="Advanced">Advanced</option>
                    <option value="Intermediate">Intermediate</option>
                    <option value="Basic">Basic</option>
                  </select>
                  <Button onClick={addLanguage} variant="outline">
                    <Plus className="w-4 h-4" />
                  </Button>
                </div>
              </div>
            )}

            {/* AI Enhancement Section - Always visible */}
            <div className="bg-gradient-to-r from-blue-500/10 to-orange-500/10 rounded-2xl border border-blue-200 dark:border-blue-800 p-6 shadow-lg">
              <h2 className="font-semibold text-lg mb-4 flex items-center gap-2">
                <Sparkles className="w-5 h-5 text-blue-500" />
                AI Enhancement
              </h2>
              <Button 
                className="w-full bg-gradient-to-r from-blue-500 to-orange-500 hover:from-blue-600 hover:to-orange-600 shadow-lg" 
                onClick={handleAIEnhance} 
                disabled={generating}
                size="lg"
              >
                {generating ? (
                  <>
                    <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                    AI is enhancing your CV...
                  </>
                ) : (
                  <>
                    <Sparkles className="w-4 h-4 mr-2" />
                    Enhance with AI
                  </>
                )}
              </Button>
              <p className="text-xs text-muted-foreground text-center mt-3">
                AI will optimize your summary, suggest relevant skills, and improve your CV's impact
              </p>
            </div>
          </div>
        </div>

        {/* Floating Preview Button */}
        <div className="fixed bottom-8 right-8 z-50">
          <Dialog open={previewOpen} onOpenChange={setPreviewOpen}>
            <DialogTrigger asChild>
              <Button className="rounded-full w-14 h-14 bg-gradient-to-r from-blue-500 to-orange-500 hover:from-blue-600 hover:to-orange-600 shadow-xl">
                <Eye className="w-6 h-6" />
              </Button>
            </DialogTrigger>
            <DialogContent className="max-w-4xl max-h-[80vh] overflow-y-auto">
              <DialogHeader>
                <DialogTitle className="text-2xl font-bold">CV Preview</DialogTitle>
              </DialogHeader>
              <div className="p-8 bg-white dark:bg-gray-800 rounded-xl">
                {/* Header */}
                <div className="text-center mb-8 pb-6 border-b border-gray-200 dark:border-gray-700">
                  <h1 className="text-3xl font-bold mb-2">{formData.fullName}</h1>
                  <p className="text-xl text-blue-600 dark:text-blue-400 mb-3">{formData.title}</p>
                  <div className="flex flex-wrap justify-center gap-3 text-sm text-gray-600 dark:text-gray-400">
                    <span>{formData.email}</span>
                    <span>•</span>
                    <span>{formData.phone}</span>
                    <span>•</span>
                    <span>{formData.location}</span>
                    {formData.website && (
                      <>
                        <span>•</span>
                        <span>{formData.website}</span>
                      </>
                    )}
                  </div>
                </div>

                {/* Summary */}
                <div className="mb-8">
                  <h2 className="text-xl font-semibold mb-3 text-gray-800 dark:text-gray-200">Professional Summary</h2>
                  <p className="text-gray-700 dark:text-gray-300 leading-relaxed">{formData.summary}</p>
                </div>

                {/* Skills */}
                <div className="mb-8">
                  <h2 className="text-xl font-semibold mb-3 text-gray-800 dark:text-gray-200">Technical Skills</h2>
                  <div className="flex flex-wrap gap-2">
                    {formData.skills.map((skill) => (
                      <span key={skill} className="px-3 py-1.5 bg-gray-100 dark:bg-gray-700 rounded-full text-sm">
                        {skill}
                      </span>
                    ))}
                  </div>
                </div>

                {/* Experience */}
                {formData.experience.length > 0 && (
                  <div className="mb-8">
                    <h2 className="text-xl font-semibold mb-3 text-gray-800 dark:text-gray-200">Work Experience</h2>
                    {formData.experience.map((exp) => (
                      <div key={exp.id} className="mb-6">
                        <div className="flex justify-between items-start mb-2">
                          <div>
                            <h3 className="font-semibold text-lg">{exp.position}</h3>
                            <p className="text-gray-600 dark:text-gray-400">{exp.company}</p>
                          </div>
                          <p className="text-sm text-gray-500 dark:text-gray-500">{exp.period}</p>
                        </div>
                        <p className="text-gray-700 dark:text-gray-300 mb-2">{exp.description}</p>
                        {exp.achievements && exp.achievements.length > 0 && (
                          <ul className="list-disc list-inside space-y-1 text-gray-700 dark:text-gray-300">
                            {exp.achievements.map((achievement, idx) => (
                              <li key={idx} className="text-sm">{achievement}</li>
                            ))}
                          </ul>
                        )}
                      </div>
                    ))}
                  </div>
                )}

                {/* Education */}
                {formData.education.length > 0 && (
                  <div className="mb-8">
                    <h2 className="text-xl font-semibold mb-3 text-gray-800 dark:text-gray-200">Education</h2>
                    {formData.education.map((edu) => (
                      <div key={edu.id} className="mb-4">
                        <div className="flex justify-between items-start">
                          <div>
                            <h3 className="font-semibold">{edu.degree}</h3>
                            <p className="text-gray-600 dark:text-gray-400">{edu.school}</p>
                          </div>
                          <p className="text-sm text-gray-500 dark:text-gray-500">{edu.year}</p>
                        </div>
                        {edu.description && (
                          <p className="text-sm text-gray-700 dark:text-gray-300 mt-1">{edu.description}</p>
                        )}
                      </div>
                    ))}
                  </div>
                )}

                {/* Certifications */}
                {formData.certifications.length > 0 && (
                  <div className="mb-8">
                    <h2 className="text-xl font-semibold mb-3 text-gray-800 dark:text-gray-200">Certifications</h2>
                    <div className="grid gap-2">
                      {formData.certifications.map((cert, idx) => (
                        <div key={idx} className="flex justify-between items-center">
                          <span className="text-gray-700 dark:text-gray-300">{cert.name}</span>
                          <span className="text-sm text-gray-500 dark:text-gray-500">{cert.year}</span>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {/* Projects */}
                {formData.projects.length > 0 && (
                  <div className="mb-8">
                    <h2 className="text-xl font-semibold mb-3 text-gray-800 dark:text-gray-200">Projects</h2>
                    {formData.projects.map((project, idx) => (
                      <div key={idx} className="mb-4">
                        <h3 className="font-semibold">{project.name}</h3>
                        <p className="text-sm text-gray-700 dark:text-gray-300 mt-1">{project.description}</p>
                        <div className="flex flex-wrap gap-1 mt-2">
                          {project.technologies.map((tech, i) => (
                            <span key={i} className="px-2 py-0.5 bg-gray-100 dark:bg-gray-700 rounded text-xs">
                              {tech}
                            </span>
                          ))}
                        </div>
                      </div>
                    ))}
                  </div>
                )}

                {/* Languages */}
                {formData.languages.length > 0 && (
                  <div>
                    <h2 className="text-xl font-semibold mb-3 text-gray-800 dark:text-gray-200">Languages</h2>
                    <div className="grid gap-2">
                      {formData.languages.map((lang, idx) => (
                        <div key={idx} className="flex justify-between items-center">
                          <span className="text-gray-700 dark:text-gray-300">{lang.name}</span>
                          <span className="text-sm text-gray-500 dark:text-gray-500">{lang.level}</span>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </div>
              <div className="flex justify-end gap-3 mt-4 pt-4 border-t border-gray-200 dark:border-gray-700">
                <Button variant="outline" onClick={() => setPreviewOpen(false)}>
                  Close
                </Button>
                <Button className="bg-gradient-to-r from-blue-500 to-orange-500" onClick={handleDownload}>
                  <Download className="w-4 h-4 mr-2" />
                  Download PDF
                </Button>
              </div>
            </DialogContent>
          </Dialog>
        </div>
      </div>
    </div>
  );
};

export default CVGenerator;