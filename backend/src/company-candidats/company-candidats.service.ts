// src/company-candidats/company-candidats.service.ts
import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository, IsNull } from 'typeorm';
import { CreateCompanyCandidatDto } from './dto/create-company-candidat.dto';
import { UpdateCompanyCandidatDto } from './dto/update-company-candidat.dto';
import { CompanyCandidat } from './entities/company-candidat.entity';
import { Entreprise } from '../entreprise/entities/entreprise.entity';
import { Candidat } from '../candidat/entities/candidat.entity';
import { Offreemploi } from '../offreemploi/entities/offreemploi.entity';

@Injectable()
export class CompanyCandidatsService {
  constructor(
    @InjectRepository(CompanyCandidat)
    private companyCandidatRepository: Repository<CompanyCandidat>,
    @InjectRepository(Entreprise)
    private entrepriseRepository: Repository<Entreprise>,
    @InjectRepository(Candidat)
    private candidatRepository: Repository<Candidat>,
    @InjectRepository(Offreemploi)
    private offreemploiRepository: Repository<Offreemploi>,
  ) {}

  async create(createCompanyCandidatDto: CreateCompanyCandidatDto): Promise<CompanyCandidat> {
    const { companyId, candidatId, jobId, status = 'pending' } = createCompanyCandidatDto;
    
    // Verify company exists
    const company = await this.entrepriseRepository.findOne({ where: { id: companyId } });
    if (!company) {
      throw new NotFoundException(`Company with ID ${companyId} not found`);
    }
    
    // Verify candidate exists
    const candidate = await this.candidatRepository.findOne({ 
      where: { id: candidatId },
      relations: ['competence', 'experience']
    });
    if (!candidate) {
      throw new NotFoundException(`Candidate with ID ${candidatId} not found`);
    }
    
    // Verify job exists if provided
    let job: Offreemploi | null = null;
    if (jobId) {
      job = await this.offreemploiRepository.findOne({ 
        where: { id: jobId },
        relations: ['requiredSkills']
      });
      if (!job) {
        throw new NotFoundException(`Job with ID ${jobId} not found`);
      }
    }
    
    // Calculate match score
    const matchScore = this.calculateMatchScore(candidate, job);
    
    // Check if relationship already exists
    const whereCondition: any = { companyId, candidatId };
    if (jobId) {
      whereCondition.jobId = jobId;
    } else {
      whereCondition.jobId = IsNull();
    }
    
    const existing = await this.companyCandidatRepository.findOne({
      where: whereCondition
    });
    
    if (existing) {
      return existing;
    }
    
    const companyCandidat = this.companyCandidatRepository.create({
      companyId,
      candidatId,
      jobId: jobId || undefined,
      status,
      matchScore,
      appliedAt: new Date(),
    });
    
    return this.companyCandidatRepository.save(companyCandidat);
  }

  async findAll(): Promise<CompanyCandidat[]> {
    return this.companyCandidatRepository.find({
      relations: ['candidat', 'company', 'job', 'candidat.competence', 'candidat.experience'],
      order: { matchScore: 'DESC' },
    });
  }

  async findByCompany(companyId: number, jobId?: number): Promise<any[]> {
    const whereCondition: any = { companyId };
    if (jobId) {
      whereCondition.jobId = jobId;
    }
    
    const results = await this.companyCandidatRepository.find({
      where: whereCondition,
      relations: ['candidat', 'job', 'candidat.competence', 'candidat.experience'],
      order: { matchScore: 'DESC' },
    });
    
    // Transform to include candidate details using correct Candidat property names
    return results.map(record => ({
      id: record.candidat.id,
      firstName: record.candidat.prenom,
      lastName: record.candidat.nom,
      email: record.candidat.email,
      phone: record.candidat.telephone,
      location: record.candidat.ville,
      skills: record.candidat.competence?.map(c => c.nom) || [],
      currentJobTitle: record.candidat.titre,
      yearsOfExperience: record.candidat.anneeExperience,
      matchScore: record.matchScore,
      status: record.status,
      appliedForJob: record.job?.titre,
      appliedAt: record.appliedAt,
      bio: record.candidat.bio,
      linkedin: record.candidat.linkedin,
      github: record.candidat.github,
      niveauEtudes: record.candidat.niveauEtudes,
      imageURL: record.candidat.imageURL,
    }));
  }

  async findByJob(jobId: number): Promise<CompanyCandidat[]> {
    return this.companyCandidatRepository.find({
      where: { jobId },
      relations: ['candidat', 'candidat.competence', 'candidat.experience'],
      order: { matchScore: 'DESC' },
    });
  }

  async findOne(id: number): Promise<CompanyCandidat> {
    const companyCandidat = await this.companyCandidatRepository.findOne({
      where: { id },
      relations: ['candidat', 'company', 'job', 'candidat.competence', 'candidat.experience', 'candidat.formartion', 'candidat.certification'],
    });
    
    if (!companyCandidat) {
      throw new NotFoundException(`Company candidat with ID ${id} not found`);
    }
    
    return companyCandidat;
  }

  async findByCandidateAndJob(candidateId: number, jobId: number): Promise<CompanyCandidat> {
    const record = await this.companyCandidatRepository.findOne({
      where: { candidatId: candidateId, jobId },
    });
    
    if (!record) {
      throw new NotFoundException(`Application not found for candidate ${candidateId} and job ${jobId}`);
    }
    
    return record;
  }

  async update(id: number, updateCompanyCandidatDto: UpdateCompanyCandidatDto): Promise<CompanyCandidat> {
    const companyCandidat = await this.findOne(id);
    Object.assign(companyCandidat, updateCompanyCandidatDto);
    return this.companyCandidatRepository.save(companyCandidat);
  }

  async updateStatus(id: number, status: string): Promise<CompanyCandidat> {
    const companyCandidat = await this.findOne(id);
    companyCandidat.status = status;
    return this.companyCandidatRepository.save(companyCandidat);
  }

  async remove(id: number): Promise<{ message: string }> {
    const result = await this.companyCandidatRepository.delete(id);
    if (result.affected === 0) {
      throw new NotFoundException(`Company candidat with ID ${id} not found`);
    }
    return { message: `Candidate ${id} removed successfully` };
  }

  private calculateMatchScore(candidate: Candidat, job: Offreemploi | null): number {
    if (!job) {
      return Math.floor(Math.random() * 40) + 60;
    }
    
    let score = 0;
    const candidateSkills = candidate.competence?.map(c => c.nom?.toLowerCase()) || [];
    const jobSkills = (job as any).requiredSkills?.map((s: any) => s.nom?.toLowerCase()) || [];
    
    // Match skills (40% weight)
    if (candidateSkills.length > 0 && jobSkills.length > 0) {
      const matchingSkills = candidateSkills.filter(s => jobSkills.includes(s));
      const skillScore = (matchingSkills.length / jobSkills.length) * 40;
      score += skillScore;
    } else if (candidateSkills.length > 0) {
      score += 20;
    }
    
    // Match experience (30% weight)
    const minYears = (job as any).minYearsExperience || 0;
    const candidateYears = candidate.anneeExperience || 0;
    
    if (candidateYears >= minYears) {
      score += 30;
    } else if (candidateYears >= minYears * 0.7) {
      score += 15;
    } else if (candidateYears >= minYears * 0.5) {
      score += 8;
    }
    
    // Match location (20% weight)
    if (candidate.ville && (job as any).ville) {
      if (candidate.ville.toLowerCase() === (job as any).ville.toLowerCase()) {
        score += 20;
      } else if ((job as any).remote) {
        score += 15;
      } else if (candidate.ville.toLowerCase().includes((job as any).ville.toLowerCase()) ||
                 (job as any).ville.toLowerCase().includes(candidate.ville.toLowerCase())) {
        score += 10;
      }
    } else if ((job as any).remote) {
      score += 15;
    } else {
      score += 5;
    }
    
    // Match education (10% weight)
    if (candidate.niveauEtudes && (job as any).minEducationLevel) {
      const educationLevels = ['high school', 'associate', 'bachelor', 'master', 'phd'];
      const candidateLevel = educationLevels.findIndex(level => 
        candidate.niveauEtudes.toLowerCase().includes(level.toLowerCase())
      );
      const requiredLevel = educationLevels.findIndex(level => 
        (job as any).minEducationLevel.toLowerCase().includes(level.toLowerCase())
      );
      
      if (candidateLevel >= requiredLevel && requiredLevel !== -1) {
        score += 10;
      } else if (candidateLevel === requiredLevel - 1 && requiredLevel !== -1) {
        score += 5;
      } else if (candidateLevel !== -1) {
        score += 3;
      }
    } else if (candidate.niveauEtudes) {
      score += 5;
    }
    
    return Math.min(Math.round(score), 100);
  }
}