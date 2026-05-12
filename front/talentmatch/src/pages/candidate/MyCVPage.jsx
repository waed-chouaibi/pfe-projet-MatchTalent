import { useState, useRef } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import { Download, Upload, Sparkles, Eye, Plus, Trash2, Loader2, FileText, X } from "lucide-react";
import { toast } from "sonner";
import api from "@/services/api";
const MyCVPage = () => {
  const [generating, setGenerating] = useState(false);
  const [cvFile, setCvFile] = useState(null);
  const [cvFileName, setCvFileName] = useState("");
  const fileInputRef = useRef(null);
  
  const [cvData, setCvData] = useState({
    summary: "Experienced Full Stack Developer with 6+ years of expertise in building scalable web applications. Passionate about React, Node.js, and cloud technologies.",
    skills: ["React", "TypeScript", "Node.js", "Python", "Docker", "PostgreSQL"],
  });

  const [newSkill, setNewSkill] = useState("");

  const addSkill = () => {
    if (newSkill && !cvData.skills.includes(newSkill)) {
      setCvData({ ...cvData, skills: [...cvData.skills, newSkill] });
      setNewSkill("");
    }
  };

  const removeSkill = (skill) => {
    setCvData({ ...cvData, skills: cvData.skills.filter(s => s !== skill) });
  };

  const handleFileUpload = (e) => {
    const file = e.target.files[0];
    if (file) {
      const validTypes = ["application/pdf", "application/msword", "application/vnd.openxmlformats-officedocument.wordprocessingml.document"];
      if (validTypes.includes(file.type)) {
        if (file.size <= 5 * 1024 * 1024) {
          setCvFile(file);
          setCvFileName(file.name);
          toast.success(`CV "${file.name}" uploaded successfully`);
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
    toast.info("CV removed");
  };

  const handleAIEnhance = () => {
    setGenerating(true);
    setTimeout(() => {
      setCvData({
        ...cvData,
        summary: "Award-winning Full Stack Developer with 6+ years of experience delivering high-impact solutions. Expert in React, Node.js, and cloud architecture. Proven track record of leading teams and optimizing performance.",
        skills: [...cvData.skills, "GraphQL", "AWS"],
      });
      setGenerating(false);
      toast.success("AI has enhanced your CV!");
    }, 2000);
  };

  const handleDownload = () => {
    if (!cvFile && !cvFileName) {
      toast.error("Please upload a CV first");
      return;
    }
    toast.success("CV downloaded successfully!");
  };

  return (
    <div className="max-w-4xl mx-auto">
      <div className="bg-card rounded-2xl border border-border shadow-sm p-6">
        <div className="space-y-6">
          {/* CV Upload Section */}
          <div>
            <h2 className="font-semibold text-lg mb-3">Upload CV</h2>
            <div className="border-2 border-dashed border-border rounded-lg p-6 text-center hover:border-primary transition-colors">
              <input
                type="file"
                accept=".pdf,.doc,.docx"
                onChange={handleFileUpload}
                className="hidden"
                id="cv-upload-main"
                ref={fileInputRef}
              />
              {!cvFile && !cvFileName ? (
                <label htmlFor="cv-upload-main" className="cursor-pointer block">
                  <Upload className="w-10 h-10 text-muted-foreground mx-auto mb-2" />
                  <p className="text-muted-foreground text-sm mb-1">Click to upload your CV</p>
                  <p className="text-xs text-muted-foreground">PDF, DOC, DOCX up to 5MB</p>
                </label>
              ) : (
                <div className="flex items-center justify-between gap-3 bg-muted/30 rounded-lg p-3">
                  <div className="flex items-center gap-3">
                    <FileText className="w-8 h-8 text-primary" />
                    <div className="text-left">
                      <p className="text-sm font-medium">{cvFileName}</p>
                      {cvFile && (
                        <p className="text-xs text-muted-foreground">
                          {(cvFile.size / 1024 / 1024).toFixed(2)} MB
                        </p>
                      )}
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
          </div>

          {/* Professional Summary */}
          <div>
            <h2 className="font-semibold text-lg mb-3">Professional Summary</h2>
            <Textarea
              value={cvData.summary}
              onChange={(e) => setCvData({ ...cvData, summary: e.target.value })}
              rows={5}
              className="mb-3"
            />
            <Button 
              className="w-full bg-gradient-primary" 
              onClick={handleAIEnhance} 
              disabled={generating}
            >
              {generating ? (
                <>
                  <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                  Enhancing...
                </>
              ) : (
                <>
                  <Sparkles className="w-4 h-4 mr-2" />
                  Enhance with AI
                </>
              )}
            </Button>
          </div>

          {/* Skills */}
          <div>
            <div className="flex items-center justify-between mb-3">
              <h2 className="font-semibold text-lg">Skills</h2>
              <div className="flex gap-2">
                <Input
                  placeholder="Add new skill..."
                  value={newSkill}
                  onChange={(e) => setNewSkill(e.target.value)}
                  onKeyPress={(e) => e.key === "Enter" && addSkill()}
                  className="w-40 h-9 text-sm"
                />
                <Button onClick={addSkill} variant="outline" size="sm">
                  <Plus className="w-4 h-4" />
                </Button>
              </div>
            </div>
            <div className="flex flex-wrap gap-2">
              {cvData.skills.map((skill) => (
                <Badge key={skill} variant="primary" className="px-3 py-1.5 text-sm flex items-center gap-1">
                  {skill}
                  <button onClick={() => removeSkill(skill)} className="ml-1 text-muted-foreground hover:text-destructive">
                    <Trash2 className="w-3 h-3" />
                  </button>
                </Badge>
              ))}
            </div>
          </div>

          {/* Actions */}
          <div className="flex gap-3 pt-2">
            <Button 
              variant="outline" 
              className="flex-1"
              onClick={() => fileInputRef.current?.click()}
            >
              <Upload className="w-4 h-4 mr-2" />
              Change CV
            </Button>
            <Button 
              variant="outline" 
              className="flex-1"
              onClick={handleDownload}
              disabled={!cvFile && !cvFileName}
            >
              <Download className="w-4 h-4 mr-2" />
              Download CV
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default MyCVPage;