import { useState, useRef } from "react";
import { useNavigate } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import { Sparkles, User, Mail, Lock, Phone, MapPin, Plus, X, Upload, FileText } from "lucide-react";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import { toast } from "sonner";
import { useAuth } from "@/context/AuthContext";

const CandidateSignup = () => {
  const navigate = useNavigate();
  const { signup } = useAuth();
  const [step, setStep] = useState(1);
  const [loading, setLoading] = useState(false);
  const [skills, setSkills] = useState([]);
  const [newSkill, setNewSkill] = useState("");
  const [cvFile, setCvFile] = useState(null);
  const [cvFileName, setCvFileName] = useState("");
  const fileInputRef = useRef(null);
  
  const [formData, setFormData] = useState({
    fullName: "",
    email: "",
    password: "",
    phone: "",
    location: "",
    experience: "",
    education: "",
    bio: "",
  });

  const addSkill = () => {
    if (newSkill && !skills.includes(newSkill)) {
      setSkills([...skills, newSkill]);
      setNewSkill("");
    }
  };

  const removeSkill = (skill) => {
    setSkills(skills.filter((s) => s !== skill));
  };

  const handleFileUpload = (e) => {
    const file = e.target.files[0];
    if (file) {
      // Check file type
      const validTypes = ["application/pdf", "application/msword", "application/vnd.openxmlformats-officedocument.wordprocessingml.document"];
      if (validTypes.includes(file.type)) {
        // Check file size (max 5MB)
        if (file.size <= 5 * 1024 * 1024) {
          setCvFile(file);
          setCvFileName(file.name);
          toast.success(`CV "${file.name}" selected successfully`);
        } else {
          toast.error("File size must be less than 5MB");
        }
      } else {
        toast.error("Please upload a valid PDF or DOC file");
      }
    }
  };

  const removeFile = () => {
    setCvFile(null);
    setCvFileName("");
    if (fileInputRef.current) {
      fileInputRef.current.value = "";
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!formData.fullName || !formData.email || !formData.password) {
      toast.error("Please fill in all required fields");
      return;
    }
    
    if (!cvFile) {
      toast.error("Please upload your CV");
      return;
    }
    
    setLoading(true);
    try {
      // In a real app, you would upload the CV file to a server here
      // For now, we'll simulate the signup process
      const userData = {
        name: formData.fullName,
        email: formData.email,
        password: formData.password,
        role: "candidate",
        phone: formData.phone,
        location: formData.location,
        experience: formData.experience,
        education: formData.education,
        bio: formData.bio,
        skills: skills,
        cvName: cvFileName,
      };
      
      await signup(userData);
      
      // Store additional data in localStorage
      const candidateProfile = {
        ...userData,
        cvFile: cvFileName,
        signupDate: new Date().toISOString(),
      };
      localStorage.setItem("candidateProfile", JSON.stringify(candidateProfile));
      
      toast.success("Account created successfully!");
      navigate("/candidate/dashboard");
    } catch (error) {
      toast.error("Signup failed. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  const nextStep = () => {
    if (step === 1 && (!formData.fullName || !formData.email || !formData.password)) {
      toast.error("Please fill in all required fields");
      return;
    }
    setStep(step + 1);
  };

  const prevStep = () => {
    setStep(step - 1);
  };

  return (
    <div className="min-h-screen bg-background">
      <Navbar />
      <div className="pt-32 pb-20">
        <div className="container mx-auto px-4 max-w-2xl">
          <div className="bg-card rounded-2xl border border-border shadow-sm p-8">
            <div className="text-center mb-8">
              <div className="w-16 h-16 rounded-full bg-gradient-primary flex items-center justify-center mx-auto mb-4">
                <Sparkles className="w-8 h-8 text-white" />
              </div>
              <h1 className="text-2xl font-bold">Create Candidate Account</h1>
              <p className="text-muted-foreground mt-2">Join TalentMatch AI and find your dream job</p>
            </div>

            {/* Stepper */}
            <div className="flex items-center justify-between mb-8">
              {[1, 2, 3, 4].map((s) => (
                <div key={s} className="flex items-center flex-1">
                  <div
                    className={`w-10 h-10 rounded-full flex items-center justify-center font-semibold ${
                      step >= s
                        ? "bg-gradient-primary text-white"
                        : "bg-muted text-muted-foreground"
                    }`}
                  >
                    {s}
                  </div>
                  {s < 4 && (
                    <div
                      className={`flex-1 h-0.5 mx-2 ${
                        step > s ? "bg-primary" : "bg-border"
                      }`}
                    />
                  )}
                </div>
              ))}
            </div>

            <form onSubmit={handleSubmit}>
              {step === 1 && (
                <div className="space-y-4">
                  <div>
                    <Label>Full Name *</Label>
                    <div className="relative mt-1">
                      <User className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                      <Input
                        placeholder="John Doe"
                        className="pl-10"
                        value={formData.fullName}
                        onChange={(e) => setFormData({ ...formData, fullName: e.target.value })}
                      />
                    </div>
                  </div>
                  <div>
                    <Label>Email *</Label>
                    <div className="relative mt-1">
                      <Mail className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                      <Input
                        type="email"
                        placeholder="john@example.com"
                        className="pl-10"
                        value={formData.email}
                        onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                      />
                    </div>
                  </div>
                  <div>
                    <Label>Password *</Label>
                    <div className="relative mt-1">
                      <Lock className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                      <Input
                        type="password"
                        placeholder="Min. 6 characters"
                        className="pl-10"
                        value={formData.password}
                        onChange={(e) => setFormData({ ...formData, password: e.target.value })}
                      />
                    </div>
                  </div>
                  <div>
                    <Label>Phone</Label>
                    <div className="relative mt-1">
                      <Phone className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                      <Input
                        placeholder="+33 6 12 34 56 78"
                        className="pl-10"
                        value={formData.phone}
                        onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                      />
                    </div>
                  </div>
                  <div>
                    <Label>Location</Label>
                    <div className="relative mt-1">
                      <MapPin className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                      <Input
                        placeholder="Paris, France"
                        className="pl-10"
                        value={formData.location}
                        onChange={(e) => setFormData({ ...formData, location: e.target.value })}
                      />
                    </div>
                  </div>
                </div>
              )}

              {step === 2 && (
                <div className="space-y-4">
                  <div>
                    <Label>Years of Experience</Label>
                    <Input
                      placeholder="e.g., 5 years"
                      value={formData.experience}
                      onChange={(e) => setFormData({ ...formData, experience: e.target.value })}
                    />
                  </div>
                  <div>
                    <Label>Education</Label>
                    <Input
                      placeholder="e.g., Master in Computer Science"
                      value={formData.education}
                      onChange={(e) => setFormData({ ...formData, education: e.target.value })}
                    />
                  </div>
                  <div>
                    <Label>Skills</Label>
                    <div className="flex flex-wrap gap-2 mb-2">
                      {skills.map((skill) => (
                        <Badge key={skill} variant="primary" className="flex items-center gap-1">
                          {skill}
                          <button onClick={() => removeSkill(skill)} className="hover:text-destructive">
                            <X className="w-3 h-3" />
                          </button>
                        </Badge>
                      ))}
                    </div>
                    <div className="flex gap-2">
                      <Input
                        placeholder="Add skill..."
                        value={newSkill}
                        onChange={(e) => setNewSkill(e.target.value)}
                        onKeyPress={(e) => e.key === "Enter" && addSkill()}
                      />
                      <Button type="button" variant="outline" onClick={addSkill}>
                        <Plus className="w-4 h-4" />
                      </Button>
                    </div>
                  </div>
                  <div>
                    <Label>Bio / Summary</Label>
                    <Textarea
                      placeholder="Tell us about yourself..."
                      rows={4}
                      value={formData.bio}
                      onChange={(e) => setFormData({ ...formData, bio: e.target.value })}
                    />
                  </div>
                </div>
              )}

              {step === 3 && (
                <div className="space-y-4">
                  <div>
                    <Label>Upload CV *</Label>
                    <div className="border-2 border-dashed border-border rounded-lg p-6 text-center hover:border-primary transition-colors">
                      <input
                        type="file"
                        accept=".pdf,.doc,.docx"
                        onChange={handleFileUpload}
                        className="hidden"
                        id="cv-upload"
                        ref={fileInputRef}
                      />
                      {!cvFile ? (
                        <label htmlFor="cv-upload" className="cursor-pointer block">
                          <Upload className="w-12 h-12 text-muted-foreground mx-auto mb-3" />
                          <p className="text-muted-foreground mb-2">Click to upload your CV</p>
                          <p className="text-xs text-muted-foreground">PDF, DOC, DOCX up to 5MB</p>
                        </label>
                      ) : (
                        <div className="flex items-center justify-between gap-3 bg-muted/30 rounded-lg p-3">
                          <div className="flex items-center gap-3">
                            <FileText className="w-8 h-8 text-primary" />
                            <div className="text-left">
                              <p className="text-sm font-medium">{cvFileName}</p>
                              <p className="text-xs text-muted-foreground">
                                {(cvFile.size / 1024 / 1024).toFixed(2)} MB
                              </p>
                            </div>
                          </div>
                          <button
                            type="button"
                            onClick={removeFile}
                            className="p-2 rounded-full hover:bg-destructive/10 transition-colors"
                          >
                            <X className="w-5 h-5 text-destructive" />
                          </button>
                        </div>
                      )}
                    </div>
                    <p className="text-xs text-muted-foreground mt-2">
                      * Your CV will be used for job applications and AI matching
                    </p>
                  </div>
                </div>
              )}

              {step === 4 && (
                <div className="space-y-4">
                  <div className="bg-muted/30 rounded-lg p-4">
                    <h3 className="font-semibold mb-3">Review your information</h3>
                    <div className="space-y-2 text-sm">
                      <p><span className="text-muted-foreground">Name:</span> {formData.fullName}</p>
                      <p><span className="text-muted-foreground">Email:</span> {formData.email}</p>
                      {formData.phone && <p><span className="text-muted-foreground">Phone:</span> {formData.phone}</p>}
                      {formData.location && <p><span className="text-muted-foreground">Location:</span> {formData.location}</p>}
                      {formData.experience && <p><span className="text-muted-foreground">Experience:</span> {formData.experience}</p>}
                      {formData.education && <p><span className="text-muted-foreground">Education:</span> {formData.education}</p>}
                      {skills.length > 0 && <p><span className="text-muted-foreground">Skills:</span> {skills.join(", ")}</p>}
                      {cvFileName && <p><span className="text-muted-foreground">CV:</span> {cvFileName}</p>}
                    </div>
                  </div>
                </div>
              )}

              <div className="flex gap-3 mt-8">
                {step > 1 && (
                  <Button type="button" variant="outline" onClick={prevStep}>
                    Back
                  </Button>
                )}
                {step < 4 ? (
                  <Button type="button" className="flex-1 bg-gradient-primary" onClick={nextStep}>
                    Continue
                  </Button>
                ) : (
                  <Button type="submit" className="flex-1 bg-gradient-primary" disabled={loading}>
                    {loading ? "Creating Account..." : "Create Account"}
                  </Button>
                )}
              </div>
            </form>
          </div>
        </div>
      </div>
      <Footer />
    </div>
  );
};

export default CandidateSignup;