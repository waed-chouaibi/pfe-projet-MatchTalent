// candidat-dashboard/candidat-dashboard.service.ts
import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Candidat } from '../candidat/entities/candidat.entity';
import { Condidature } from '../condidature/entities/condidature.entity';
import { Offreemploi } from '../offreemploi/entities/offreemploi.entity';
import { Competence } from '../competence/entities/competence.entity';
import { Experience } from '../experience/entities/experience.entity';
import { Formation } from '../formation/entities/formation.entity';

export interface CandidatStats {
  totalApplications: number;
  pendingApplications: number;
  interviewsScheduled: number;
  profileViews: number;
  averageMatchScore: number;
}

export interface SavedJob {
  id: number;
  jobId: number;
  title: string;
  company: string;
  location: string;
  type: string;
  salary: string;
  savedDate: Date;
}

export interface Recommendation {
  id: number;
  title: string;
  company: string;
  location: string;
  type: string;
  salary: string;
  matchScore: number;
  tags: string[];
  reason: string;
  logo: string;
}

export interface Insight {
  title: string;
  description: string;
  type: string;
}

@Injectable()
export class CandidatDashboardService {
  constructor(
    @InjectRepository(Candidat)
    private candidatRepository: Repository<Candidat>,
    @InjectRepository(Condidature)
    private condidatureRepository: Repository<Condidature>,
    @InjectRepository(Offreemploi)
    private offreRepository: Repository<Offreemploi>,
    @InjectRepository(Competence)
    private competenceRepository: Repository<Competence>,
    @InjectRepository(Experience)
    private experienceRepository: Repository<Experience>,
    @InjectRepository(Formation)
    private formationRepository: Repository<Formation>,
  ) {}

  async getCandidatStats(candidatId: number): Promise<CandidatStats> {
    const applications = await this.condidatureRepository.find({
      where: { candidat: { id: candidatId } },
      relations: ['offreemploi']
    });

    const totalApplications = applications.length;
    const pendingApplications = applications.filter(app => app.statut === 'en_attente' || app.statut === 'Submitted').length;
    const interviewsScheduled = applications.filter(app => app.statut === 'Interview' || app.statut === 'entretien').length;
    
    const avgMatchScore = applications.length > 0
      ? Math.round(applications.reduce((sum, app) => sum + (app.scoreCompatibilite || 75), 0) / applications.length)
      : 0;

    return {
      totalApplications,
      pendingApplications,
      interviewsScheduled,
      profileViews: Math.floor(Math.random() * 100) + 50,
      averageMatchScore: avgMatchScore,
    };
  }

  async getCandidatApplications(candidatId: number) {
    const applications = await this.condidatureRepository.find({
      where: { candidat: { id: candidatId } },
      relations: ['offreemploi', 'offreemploi.entreprise'],
      order: { dateCandidature: 'DESC' }
    });

    return applications.map(app => ({
      id: app.id,
      jobId: app.offreemploi.id,
      jobTitle: app.offreemploi.titre,
      company: app.offreemploi.entreprise?.nomEntreprise || 'Unknown Company',
      logo: app.offreemploi.entreprise?.nomEntreprise?.charAt(0) || 'C',
      appliedDate: app.dateCandidature,
      status: this.mapStatus(app.statut),
      matchScore: app.scoreCompatibilite || 75,
      type: app.offreemploi.typeContrat,
      location: app.offreemploi.ville,
      interviewDate: app.statut === 'Interview' ? new Date(Date.now() + 7 * 24 * 60 * 60 * 1000) : null,
    }));
  }

  async getSavedJobs(candidatId: number): Promise<SavedJob[]> {
    return [
      {
        id: 1,
        jobId: 101,
        title: "Senior Frontend Developer",
        company: "TechCorp",
        location: "Paris, France",
        type: "Full-time",
        salary: "€65k - €85k",
        savedDate: new Date(),
      },
      {
        id: 2,
        jobId: 102,
        title: "Full Stack Engineer",
        company: "Innovate Labs",
        location: "Remote",
        type: "Full-time",
        salary: "€70k - €90k",
        savedDate: new Date(Date.now() - 3 * 24 * 60 * 60 * 1000),
      },
    ];
  }

  async getRecommendations(candidatId: number): Promise<Recommendation[]> {
    const skills = await this.competenceRepository.find({
      where: { candidat: { id: candidatId } },
    });
    
    const skillNames = skills.map(s => s.nom.toLowerCase());
    
    const allJobs = await this.offreRepository.find({
      relations: ['entreprise'],
      take: 10,
    });
    
    const recommendations = allJobs.map(job => {
      const jobSkills = job.competencesReuises?.toLowerCase() || '';
      const matchCount = skillNames.filter(skill => jobSkills.includes(skill)).length;
      const matchScore = skillNames.length > 0 
        ? Math.min(95, Math.max(60, Math.round((matchCount / skillNames.length) * 100) + 20))
        : 75;
      
      return {
        id: job.id,
        title: job.titre,
        company: job.entreprise?.nomEntreprise || 'Unknown Company',
        location: job.ville,
        type: job.typeContrat,
        salary: `€${job.salaireMin}k - €${job.salaireMax}k`,
        matchScore: matchScore,
        tags: job.competencesReuises?.split(',').slice(0, 3).map(s => s.trim()) || [],
        reason: this.getRecommendationReason(matchScore),
        logo: job.entreprise?.nomEntreprise?.charAt(0) || 'C',
      };
    });
    
    return recommendations.sort((a, b) => b.matchScore - a.matchScore).slice(0, 10);
  }

  async getRecentlyViewed(candidatId: number) {
    const applications = await this.getCandidatApplications(candidatId);
    
    return applications.slice(0, 5).map(app => ({
      id: app.jobId,
      title: app.jobTitle,
      company: app.company,
      location: app.location,
      type: app.type,
      salary: "€65k - €85k",
      viewedAt: app.appliedDate,
      logo: app.logo,
    }));
  }

  async getProfileCompletion(candidatId: number) {
    const candidat = await this.candidatRepository.findOne({
      where: { id: candidatId },
      relations: ['competence', 'experience', 'formartion']
    });
    
    if (!candidat) {
      throw new NotFoundException(`Candidate with ID ${candidatId} not found`);
    }
    
    let completed = 0;
    let total = 10;
    
    if (candidat.nom && candidat.prenom) completed++;
    if (candidat.email) completed++;
    if (candidat.ville) completed++;
    if (candidat.niveauEtudes) completed++;
    if (candidat.anneeExperience > 0) completed++;
    if (candidat.competence && candidat.competence.length > 0) completed += 2;
    if (candidat.experience && candidat.experience.length > 0) completed += 2;
    if (candidat.formartion && candidat.formartion.length > 0) completed++;
    if (candidat.cv) completed++;
    
    return {
      percentage: Math.min(100, Math.round((completed / total) * 100)),
      missingFields: this.getMissingFields(candidat),
    };
  }

  async getAIInsights(candidatId: number): Promise<Insight[]> {
    const stats = await this.getCandidatStats(candidatId);
    const profileCompletion = await this.getProfileCompletion(candidatId);
    const recommendations = await this.getRecommendations(candidatId);
    
    const insights: Insight[] = [];
    
    if (profileCompletion.percentage < 70) {
      insights.push({
        title: "Complete Your Profile",
        description: `Your profile is ${profileCompletion.percentage}% complete. Add ${profileCompletion.missingFields.join(', ')} to get better job matches.`,
        type: "recommendation",
      });
    }
    
    if (stats.averageMatchScore > 80 && stats.totalApplications < 5) {
      insights.push({
        title: "You're a Top Candidate!",
        description: `Your profile matches jobs at ${stats.averageMatchScore}%. Start applying to see results.`,
        type: "success",
      });
    }
    
    if (recommendations.length > 0 && recommendations[0].matchScore > 85) {
      insights.push({
        title: "Perfect Match Found",
        description: `${recommendations[0].title} at ${recommendations[0].company} matches your profile with ${recommendations[0].matchScore}% match. Apply now!`,
        type: "opportunity",
      });
    }
    
    if (insights.length === 0) {
      insights.push({
        title: "You're on the Right Track!",
        description: "Continue applying to jobs and complete your profile to get more personalized recommendations.",
        type: "info",
      });
    }
    
    return insights;
  }

  private mapStatus(status: string): string {
    const statusMap: Record<string, string> = {
      'en_attente': 'Submitted',
      'Submitted': 'Submitted',
      'en_cours': 'In Review',
      'In Review': 'In Review',
      'entretien': 'Interview',
      'Interview': 'Interview',
      'accepte': 'Accepted',
      'Accepted': 'Accepted',
      'refuse': 'Rejected',
      'Rejected': 'Rejected',
    };
    return statusMap[status] || 'Submitted';
  }

  private getRecommendationReason(matchScore: number): string {
    if (matchScore >= 90) return "Perfect match for your skills";
    if (matchScore >= 80) return "Based on your experience";
    if (matchScore >= 70) return "Similar to jobs you've viewed";
    return "Trending in your area";
  }

  private getMissingFields(candidat: Candidat): string[] {
    const missing: string[] = [];
    if (!candidat.nom || !candidat.prenom) missing.push("full name");
    if (!candidat.ville) missing.push("location");
    if (!candidat.niveauEtudes) missing.push("education level");
    if (!candidat.competence || candidat.competence.length === 0) missing.push("skills");
    if (!candidat.experience || candidat.experience.length === 0) missing.push("work experience");
    if (!candidat.cv) missing.push("CV upload");
    return missing;
  }
}