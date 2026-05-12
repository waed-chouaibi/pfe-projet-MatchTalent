// src/pages/company/PostJobPage.jsx
import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { ArrowLeft, Briefcase, MapPin, DollarSign, Sparkles } from "lucide-react";
import { toast } from "sonner";
import api from "@/services/api";

const PostJobPage = () => {
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);

  // ✅ FIX BUG #2: Field names now match CreateCompanyJobDto DTO exactly
  const [formData, setFormData] = useState({
    titre: "",
    description: "",
    competencesReuises: "",
    salaire: "",
    lieu: "",
    typeContrat: "",
    niveauEtudesRequises: "",
    anneesExperienceMin: "",
  });

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!formData.titre || !formData.description || !formData.lieu) {
      toast.error("Please fill in all required fields");
      return;
    }

    setLoading(true);

    try {
      // ✅ FIX BUG #2: Actually call the API instead of fake setTimeout
      const response = await api.CreateCompanyJob(formData);

      if (response?.data?.success) {
        toast.success("Job posted successfully!");
        navigate("/company/jobs");
      } else {
        throw new Error(response?.data?.message || "Failed to post job");
      }
    } catch (error) {
      console.error("❌ Error posting job:", error);
      toast.error(error.response?.data?.message || error.message || "Failed to post job");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div>
      <button
        onClick={() => navigate(-1)}
        className="flex items-center gap-2 text-muted-foreground hover:text-primary mb-4 transition-colors"
      >
        <ArrowLeft className="w-4 h-4" />
        Back
      </button>

      <div className="bg-card rounded-2xl border border-border shadow-sm p-6">
        <div className="text-center mb-6">
          <div className="w-12 h-12 rounded-2xl bg-gradient-primary flex items-center justify-center mx-auto mb-3">
            <Briefcase className="w-6 h-6 text-white" />
          </div>
          <h1 className="text-xl font-bold">Post a New Job</h1>
          <p className="text-muted-foreground text-sm mt-1">Find the perfect candidate for your team</p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <Label>Job Title *</Label>
            <Input
              placeholder="e.g., Senior Frontend Developer"
              value={formData.titre}
              // ✅ FIX: Using 'titre' (matches backend DTO)
              onChange={(e) => setFormData({ ...formData, titre: e.target.value })}
              className="mt-1"
            />
          </div>

          <div>
            <Label>Job Description *</Label>
            <Textarea
              placeholder="Describe the role, responsibilities, and requirements..."
              rows={5}
              value={formData.description}
              onChange={(e) => setFormData({ ...formData, description: e.target.value })}
              className="mt-1"
            />
          </div>

          <div>
            <Label>Required Skills</Label>
            <Input
              placeholder="e.g., React, TypeScript, Node.js (comma separated)"
              value={formData.competencesReuises}
              // ✅ FIX: Using 'competencesReuises' (matches backend DTO)
              onChange={(e) => setFormData({ ...formData, competencesReuises: e.target.value })}
              className="mt-1"
            />
          </div>

          <div>
            <Label>Education Level (Optional)</Label>
            <Input
              placeholder="e.g., Bac+5, Master's Degree"
              value={formData.niveauEtudesRequises}
              onChange={(e) => setFormData({ ...formData, niveauEtudesRequises: e.target.value })}
              className="mt-1"
            />
          </div>

          <div>
            <Label>Minimum Experience (years)</Label>
            <Input
              type="number"
              placeholder="e.g., 3"
              value={formData.anneesExperienceMin}
              onChange={(e) => setFormData({ ...formData, anneesExperienceMin: e.target.value })}
              className="mt-1"
            />
          </div>

          <div className="grid md:grid-cols-2 gap-4">
            <div>
              <Label>Salary Range</Label>
              <div className="relative mt-1">
                <DollarSign className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                <Input
                  placeholder="e.g., 60k - 80k"
                  className="pl-10"
                  value={formData.salaire}
                  // ✅ FIX: Using 'salaire' (matches backend DTO)
                  onChange={(e) => setFormData({ ...formData, salaire: e.target.value })}
                />
              </div>
            </div>
            <div>
              <Label>Location *</Label>
              <div className="relative mt-1">
                <MapPin className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                <Input
                  placeholder="e.g., Paris, France or Remote"
                  className="pl-10"
                  value={formData.lieu}
                  // ✅ FIX: Using 'lieu' (matches backend DTO)
                  onChange={(e) => setFormData({ ...formData, lieu: e.target.value })}
                />
              </div>
            </div>
          </div>

          <div>
            <Label>Contract Type</Label>
            <select
              value={formData.typeContrat}
              // ✅ FIX: Using 'typeContrat' (matches backend DTO)
              onChange={(e) => setFormData({ ...formData, typeContrat: e.target.value })}
              className="w-full mt-1 px-3 py-2 rounded-lg border border-border bg-background text-sm"
            >
              <option value="">Select contract type</option>
              <option value="CDI">CDI</option>
              <option value="CDD">CDD</option>
              <option value="Freelance">Freelance</option>
              <option value="Internship">Internship</option>
            </select>
          </div>

          <div className="bg-gradient-to-r from-primary/5 to-secondary/5 rounded-xl p-3 border border-primary/10">
            <div className="flex items-start gap-2">
              <Sparkles className="w-4 h-4 text-primary mt-0.5" />
              <div>
                <p className="font-medium text-sm">AI Optimization Tip</p>
                <p className="text-xs text-muted-foreground">
                  Adding specific skill requirements will increase candidate match quality by 35%
                </p>
              </div>
            </div>
          </div>

          <div className="flex gap-3 pt-2">
            <Button type="button" variant="outline" className="flex-1" onClick={() => navigate(-1)}>
              Cancel
            </Button>
            <Button type="submit" className="flex-1 bg-gradient-primary" disabled={loading}>
              {loading ? "Publishing..." : "Publish Job"}
            </Button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default PostJobPage;