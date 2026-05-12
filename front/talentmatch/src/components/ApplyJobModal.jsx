// src/components/ApplyJobModal.jsx - COMPLETE CORRECTED VERSION WITH CANDIDATE ID
import { useState, useEffect, useRef } from "react";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { 
  Upload, 
  FileText, 
  CheckCircle2, 
  X, 
  Loader2,
  Eye,
  Trash2
} from "lucide-react";
import { toast } from "sonner";
import API from "@/services/api";
import { useAuth } from "@/context/AuthContext";

const ApplyJobModal = ({ isOpen, onClose, jobTitle, companyName, onApply, jobId }) => {
  const { user, isAuthenticated, isCandidate } = useAuth();
  const [step, setStep] = useState(1);
  const [loading, setLoading] = useState(false);
  const [uploading, setUploading] = useState(false);
  const fileInputRef = useRef(null);
  const [formData, setFormData] = useState({
    name: "",
    email: "",
    phone: "",
    coverLetter: "",
    cv: null,
    cvName: "",
  });
  const [existingCv, setExistingCv] = useState(null);
  const [candidateProfile, setCandidateProfile] = useState(null);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState(false);

  useEffect(() => {
    if (isOpen && isAuthenticated && user) {
      loadUserProfile();
      loadExistingCV();
    }
  }, [isOpen, isAuthenticated, user]);

  const loadUserProfile = async () => {
    try {
      const response = await API.GetCandidateProfile();
      const profile = response.data?.data || response.data;
      if (profile) {
        setCandidateProfile(profile);
        setFormData(prev => ({
          ...prev,
          name: profile.nom && profile.prenom ? `${profile.prenom} ${profile.nom}` : profile.nom || profile.email || "",
          email: profile.email || user?.email || "",
          phone: profile.telephone || "",
        }));
      } else if (user) {
        setFormData(prev => ({
          ...prev,
          name: user.email?.split('@')[0] || "",
          email: user.email || "",
        }));
      }
    } catch (error) {
      console.error("Error loading profile:", error);
      if (user) {
        setFormData(prev => ({
          ...prev,
          name: user.email?.split('@')[0] || "",
          email: user.email || "",
        }));
      }
    }
  };

  const loadExistingCV = async () => {
    try {
      const response = await API.GetCV();
      const cvData = response.data?.data || response.data;
      if (cvData && cvData.url) {
        setExistingCv(cvData);
      }
    } catch (error) {
      console.log("No existing CV found");
      setExistingCv(null);
    }
  };

  const handleFileUpload = (e) => {
    const file = e.target.files[0];
    setError("");
    
    if (file) {
      const validTypes = ["application/pdf", "application/msword", "application/vnd.openxmlformats-officedocument.wordprocessingml.document"];
      if (validTypes.includes(file.type)) {
        if (file.size <= 5 * 1024 * 1024) {
          setFormData({ 
            ...formData, 
            cv: file, 
            cvName: file.name 
          });
          toast.success(`File "${file.name}" selected`);
        } else {
          setError("File size must be less than 5MB");
          toast.error("File size must be less than 5MB");
        }
      } else {
        setError("Please upload a valid PDF or DOC file");
        toast.error("Please upload a valid PDF or DOC file");
      }
    }
  };

  const handleUploadCV = async () => {
    if (!formData.cv) {
      setError("Please select a CV file");
      return;
    }
    
    setUploading(true);
    setError("");
    
    const uploadFormData = new FormData();
    uploadFormData.append("cv", formData.cv);
    
    try {
      const response = await API.UploadCV(uploadFormData);
      if (response.data?.success || response.status === 200) {
        toast.success("CV uploaded successfully!");
        setFormData(prev => ({ ...prev, cv: null, cvName: "" }));
        await loadExistingCV();
        if (fileInputRef.current) {
          fileInputRef.current.value = "";
        }
        return true;
      } else {
        throw new Error("Upload failed");
      }
    } catch (error) {
      console.error("CV upload error:", error);
      setError(error.response?.data?.message || "Failed to upload CV");
      toast.error("Failed to upload CV");
      return false;
    } finally {
      setUploading(false);
    }
  };

  const handleDeleteCV = async () => {
    try {
      await API.DeleteCV();
      setExistingCv(null);
      toast.success("CV deleted successfully");
    } catch (error) {
      console.error("CV delete error:", error);
      toast.error("Failed to delete CV");
    }
  };

  const handleViewCV = () => {
    if (existingCv?.url) {
      const baseUrl = import.meta.env.VITE_API_URL || 'http://localhost:3001';
      window.open(`${baseUrl}${existingCv.url}`, '_blank');
    }
  };

  const removeSelectedFile = () => {
    setFormData({ ...formData, cv: null, cvName: "" });
    if (fileInputRef.current) {
      fileInputRef.current.value = "";
    }
  };

  const submitApplication = async () => {
    setLoading(true);
    setError("");
    
    try {
      // ✅ FIXED: Include the candidate ID from the authenticated user
      const candidatId = user?.id || user?.userId;
      
      if (!candidatId) {
        throw new Error("Candidate ID not found. Please logout and login again.");
      }
      
      const applicationData = {
        offreemploiId: parseInt(jobId),
        candidatId: candidatId,
        dateCandidature: new Date().toISOString(),
        statut: "pending",
        scoreCompatibilite: 75,
      };
      
      console.log("Submitting application:", applicationData);
      
      const response = await API.ApplyToJob(jobId, applicationData);
      
      if (response.status === 200 || response.status === 201 || response.data?.success) {
        setSuccess(true);
        toast.success(`Successfully applied to ${jobTitle}!`);
        
        if (onApply) {
          await onApply();
        }
        
        setTimeout(() => {
          onClose();
          resetForm();
        }, 2000);
      } else {
        throw new Error(response.data?.message || "Application failed");
      }
    } catch (error) {
      console.error("Apply error:", error);
      const errorMsg = error.response?.data?.message || error.message || "Failed to submit application";
      setError(errorMsg);
      toast.error(errorMsg);
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async () => {
    if (!existingCv && !formData.cv) {
      setError("Please upload your CV before applying");
      toast.error("Please upload your CV");
      return;
    }
    
    // If there's a new CV not uploaded yet, upload it first
    if (formData.cv && !existingCv) {
      setError("");
      const uploadSuccess = await handleUploadCV();
      if (!uploadSuccess) {
        return;
      }
      // Small delay to ensure CV is saved
      await new Promise(resolve => setTimeout(resolve, 500));
      await submitApplication();
    } else {
      await submitApplication();
    }
  };

  const resetForm = () => {
    setStep(1);
    setSuccess(false);
    setError("");
    setFormData({
      name: "",
      email: "",
      phone: "",
      coverLetter: "",
      cv: null,
      cvName: "",
    });
    if (fileInputRef.current) {
      fileInputRef.current.value = "";
    }
  };

  const handleClose = () => {
    resetForm();
    onClose();
  };

  const nextStep = () => {
    if (step === 1 && (!formData.name || !formData.email)) {
      setError("Please fill in your name and email");
      toast.error("Please fill in your name and email");
      return;
    }
    setError("");
    setStep(step + 1);
  };

  const prevStep = () => {
    setStep(step - 1);
    setError("");
  };

  return (
    <Dialog open={isOpen} onOpenChange={handleClose}>
      <DialogContent className="sm:max-w-md max-h-[90vh] overflow-y-auto p-0">
        <div className="p-6">
          <DialogHeader className="mb-4">
            <DialogTitle className="text-xl font-bold bg-gradient-to-r from-[#48a3e0] to-[#ff3c00] bg-clip-text text-transparent">
              Apply for {jobTitle}
            </DialogTitle>
            <DialogDescription>
              at {companyName}
            </DialogDescription>
          </DialogHeader>

          {success ? (
            <div className="text-center py-8">
              <div className="w-16 h-16 mx-auto mb-4 rounded-full bg-green-100 dark:bg-green-900/20 flex items-center justify-center">
                <CheckCircle2 className="w-8 h-8 text-green-600" />
              </div>
              <h3 className="text-lg font-semibold mb-2">Application Submitted!</h3>
              <p className="text-muted-foreground text-sm">
                Your application has been sent successfully. The company will review it and contact you soon.
              </p>
            </div>
          ) : (
            <>
              {step === 1 && (
                <div className="space-y-4 py-2">
                  <div className="space-y-2">
                    <Label htmlFor="name">Full Name *</Label>
                    <Input
                      id="name"
                      placeholder="John Doe"
                      value={formData.name}
                      onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                      className="w-full"
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="email">Email *</Label>
                    <Input
                      id="email"
                      type="email"
                      placeholder="john@example.com"
                      value={formData.email}
                      onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                      className="w-full"
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="phone">Phone Number</Label>
                    <Input
                      id="phone"
                      placeholder="+33 6 12 34 56 78"
                      value={formData.phone}
                      onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                      className="w-full"
                    />
                  </div>
                </div>
              )}

              {step === 2 && (
                <div className="space-y-4 py-2">
                  <div className="space-y-2">
                    <Label htmlFor="coverLetter">Cover Letter (Optional)</Label>
                    <Textarea
                      id="coverLetter"
                      placeholder="Tell us why you're a great fit for this position..."
                      rows={4}
                      value={formData.coverLetter}
                      onChange={(e) => setFormData({ ...formData, coverLetter: e.target.value })}
                      className="w-full resize-none"
                    />
                  </div>
                  
                  <div className="space-y-2">
                    <Label>Curriculum Vitae (CV) *</Label>
                    
                    {existingCv && !formData.cv && (
                      <div className="bg-green-50 dark:bg-green-950/20 rounded-lg p-3 flex items-center justify-between border border-green-200 dark:border-green-800">
                        <div className="flex items-center gap-3">
                          <FileText className="w-5 h-5 text-green-600" />
                          <div>
                            <p className="text-sm font-medium text-green-800 dark:text-green-300">
                              CV Already Uploaded
                            </p>
                            <p className="text-xs text-green-600 dark:text-green-400">
                              {existingCv.fileName || "Your CV is ready"}
                            </p>
                          </div>
                        </div>
                        <div className="flex gap-2">
                          <Button
                            type="button"
                            variant="ghost"
                            size="sm"
                            onClick={handleViewCV}
                            className="text-green-600 hover:text-green-700"
                          >
                            <Eye className="w-4 h-4" />
                          </Button>
                          <Button
                            type="button"
                            variant="ghost"
                            size="sm"
                            onClick={handleDeleteCV}
                            className="text-red-500 hover:text-red-600"
                          >
                            <Trash2 className="w-4 h-4" />
                          </Button>
                        </div>
                      </div>
                    )}
                    
                    <div className="border-2 border-dashed border-border rounded-lg p-4 text-center hover:border-primary transition-colors">
                      <input
                        type="file"
                        accept=".pdf,.doc,.docx"
                        onChange={handleFileUpload}
                        className="hidden"
                        id="cv-upload"
                        ref={fileInputRef}
                      />
                      {!formData.cv ? (
                        <label htmlFor="cv-upload" className="cursor-pointer block">
                          <Upload className="w-8 h-8 text-muted-foreground mx-auto mb-2" />
                          <p className="text-sm text-muted-foreground">
                            {existingCv ? "Upload a different CV" : "Click to upload your CV"}
                          </p>
                          <p className="text-xs text-muted-foreground mt-1">PDF, DOC, DOCX up to 5MB</p>
                        </label>
                      ) : (
                        <div className="flex items-center justify-between gap-2 bg-muted/30 rounded-lg p-3">
                          <div className="flex items-center gap-2">
                            <FileText className="w-5 h-5 text-primary" />
                            <span className="text-sm font-medium truncate max-w-[200px]">{formData.cvName}</span>
                          </div>
                          <div className="flex gap-2">
                            <Button
                              type="button"
                              variant="ghost"
                              size="sm"
                              onClick={handleUploadCV}
                              disabled={uploading}
                              className="bg-gradient-to-r from-[#48a3e0] to-[#ff3c00] text-white"
                            >
                              {uploading ? <Loader2 className="w-4 h-4 animate-spin" /> : "Upload"}
                            </Button>
                            <button
                              onClick={removeSelectedFile}
                              className="p-1 rounded-full hover:bg-destructive/10 transition-colors"
                            >
                              <X className="w-4 h-4 text-destructive" />
                            </button>
                          </div>
                        </div>
                      )}
                    </div>
                    
                    {!existingCv && !formData.cv && (
                      <p className="text-xs text-amber-600">⚠️ Please upload your CV to apply</p>
                    )}
                  </div>
                </div>
              )}

              {step === 3 && (
                <div className="py-4 text-center">
                  <div className="w-16 h-16 rounded-full bg-gradient-to-r from-[#48a3e0]/10 to-[#ff3c00]/10 flex items-center justify-center mx-auto mb-4">
                    <CheckCircle2 className="w-8 h-8 text-[#48a3e0]" />
                  </div>
                  <h3 className="text-lg font-semibold mb-2">Ready to Submit!</h3>
                  <p className="text-sm text-muted-foreground mb-4">
                    Please review your application before submitting.
                  </p>
                  <div className="bg-muted/30 rounded-lg p-3 text-left text-sm space-y-1">
                    <p><strong>Position:</strong> {jobTitle}</p>
                    <p><strong>Company:</strong> {companyName}</p>
                    <p><strong>Name:</strong> {formData.name}</p>
                    <p><strong>Email:</strong> {formData.email}</p>
                    {formData.phone && <p><strong>Phone:</strong> {formData.phone}</p>}
                    <p><strong>CV:</strong> {existingCv ? existingCv.fileName || "Existing CV" : formData.cvName || "Will be uploaded"}</p>
                    {formData.coverLetter && <p><strong>Cover Letter:</strong> Included</p>}
                  </div>
                </div>
              )}

              {error && (
                <div className="mt-4 p-3 rounded-lg bg-red-50 dark:bg-red-950/20 border border-red-200 dark:border-red-800 text-red-600 dark:text-red-400 text-sm">
                  {error}
                </div>
              )}

              <DialogFooter className="gap-2 mt-6">
                {step > 1 && (
                  <Button variant="outline" onClick={prevStep}>
                    Back
                  </Button>
                )}
                {step < 3 ? (
                  <Button 
                    onClick={nextStep} 
                    className="bg-gradient-to-r from-[#48a3e0] to-[#ff3c00]"
                  >
                    Continue
                  </Button>
                ) : (
                  <Button 
                    onClick={handleSubmit} 
                    className="bg-gradient-to-r from-[#48a3e0] to-[#ff3c00]"
                    disabled={loading || uploading || (!existingCv && !formData.cv)}
                  >
                    {loading || uploading ? (
                      <>
                        <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                        {uploading ? "Uploading CV..." : "Submitting..."}
                      </>
                    ) : (
                      "Submit Application"
                    )}
                  </Button>
                )}
              </DialogFooter>
            </>
          )}
        </div>
      </DialogContent>
    </Dialog>
  );
};

export default ApplyJobModal;