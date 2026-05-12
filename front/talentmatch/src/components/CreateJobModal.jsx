// src/components/CreateJobModal.jsx
import { useState } from "react";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Loader2 } from "lucide-react";
import { toast } from "sonner";
import api from "../services/api";

const CreateJobModal = ({ isOpen, onClose, onSuccess }) => {
  const [loading, setLoading] = useState(false);
  const [formData, setFormData] = useState({
    titre: "",
    description: "",
    competencesReuises: "",
    niveauEtudesRequises: "",
    anneesExperienceMin: "",
    typeContrat: "",
    salaire: "",
    lieu: "",
  });

  const contractTypes = ["CDI", "CDD", "Stage", "Alternance", "Freelance"];
  const educationLevels = ["Bac", "Bac+2", "Bac+3", "Bac+5", "Bac+8", "Non requis"];

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  const handleSelectChange = (name, value) => {
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!formData.titre || !formData.description || !formData.typeContrat || !formData.lieu) {
      toast.error("Please fill in all required fields");
      return;
    }

    setLoading(true);
    
    try {
      // CRITICAL FIX: NO entrepriseId sent from frontend
      const backendData = {
        titre: formData.titre,
        description: formData.description,
        lieu: formData.lieu,
        typeContrat: formData.typeContrat,
        salaire: formData.salaire || "",
        competencesReuises: formData.competencesReuises || "",
        niveauEtudesRequises: formData.niveauEtudesRequises || "",
        anneesExperienceMin: parseInt(formData.anneesExperienceMin) || 0,
      };
      
      console.log("📤 Sending job data (without entrepriseId):", backendData);
      
      const response = await api.CreateCompanyJob(backendData);
      
      console.log("📥 Create job response:", response);
      
      if (response?.data?.success) {
        toast.success("Job posted successfully!");
        onSuccess(response.data.data);
        // Reset form
        setFormData({
          titre: "",
          description: "",
          competencesReuises: "",
          niveauEtudesRequises: "",
          anneesExperienceMin: "",
          typeContrat: "",
          salaire: "",
          lieu: "",
        });
      } else {
        throw new Error(response?.data?.message || "Failed to create job");
      }
    } catch (error) {
      console.error("Error creating job:", error);
      toast.error(error.response?.data?.message || error.message || "Failed to create job");
    } finally {
      setLoading(false);
    }
  };

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>Post a New Job</DialogTitle>
          <DialogDescription>
            Fill in the details below to create a new job posting
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={handleSubmit} className="space-y-6">
          {/* Form fields remain the same */}
          <div>
            <Label htmlFor="titre">Job Title *</Label>
            <Input
              id="titre"
              name="titre"
              value={formData.titre}
              onChange={handleChange}
              placeholder="e.g., Senior Frontend Developer"
              required
            />
          </div>

          <div>
            <Label htmlFor="description">Job Description *</Label>
            <Textarea
              id="description"
              name="description"
              value={formData.description}
              onChange={handleChange}
              placeholder="Describe the role, responsibilities, and requirements..."
              rows={5}
              required
            />
          </div>

          <div>
            <Label htmlFor="competencesReuises">Required Skills</Label>
            <Input
              id="competencesReuises"
              name="competencesReuises"
              value={formData.competencesReuises}
              onChange={handleChange}
              placeholder="e.g., React, Node.js, TypeScript (comma separated)"
            />
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <Label htmlFor="typeContrat">Contract Type *</Label>
              <Select
                value={formData.typeContrat}
                onValueChange={(value) => handleSelectChange("typeContrat", value)}
              >
                <SelectTrigger>
                  <SelectValue placeholder="Select contract type" />
                </SelectTrigger>
                <SelectContent>
                  {contractTypes.map(type => (
                    <SelectItem key={type} value={type}>{type}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div>
              <Label htmlFor="niveauEtudesRequises">Education Level</Label>
              <Select
                value={formData.niveauEtudesRequises}
                onValueChange={(value) => handleSelectChange("niveauEtudesRequises", value)}
              >
                <SelectTrigger>
                  <SelectValue placeholder="Select education level" />
                </SelectTrigger>
                <SelectContent>
                  {educationLevels.map(level => (
                    <SelectItem key={level} value={level}>{level}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div>
              <Label htmlFor="anneesExperienceMin">Minimum Experience (years)</Label>
              <Input
                id="anneesExperienceMin"
                name="anneesExperienceMin"
                type="number"
                min="0"
                value={formData.anneesExperienceMin}
                onChange={handleChange}
                placeholder="0"
              />
            </div>

            <div>
              <Label htmlFor="lieu">Location *</Label>
              <Input
                id="lieu"
                name="lieu"
                value={formData.lieu}
                onChange={handleChange}
                placeholder="e.g., Paris, Lyon, Remote"
                required
              />
            </div>

            <div className="md:col-span-2">
              <Label htmlFor="salaire">Salary Range</Label>
              <Input
                id="salaire"
                name="salaire"
                value={formData.salaire}
                onChange={handleChange}
                placeholder="e.g., €45k - €65k"
              />
              <p className="text-xs text-muted-foreground mt-1">
                Format: €45k - €65k or €50k
              </p>
            </div>
          </div>

          <div className="flex justify-end gap-3 pt-4">
            <Button type="button" variant="outline" onClick={onClose}>
              Cancel
            </Button>
            <Button type="submit" className="bg-gradient-primary" disabled={loading}>
              {loading ? (
                <>
                  <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                  Creating...
                </>
              ) : (
                "Post Job"
              )}
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
};

export default CreateJobModal;