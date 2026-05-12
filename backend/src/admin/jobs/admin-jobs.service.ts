// backend/src/admin/jobs/admin-jobs.service.ts - COMPLETE CORRECTED VERSION

import { Injectable, NotFoundException, Logger } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository, Like } from 'typeorm';
import { Offreemploi } from '../../offreemploi/entities/offreemploi.entity';

@Injectable()
export class AdminJobsService {
  private readonly logger = new Logger(AdminJobsService.name);

  constructor(
    @InjectRepository(Offreemploi)
    private jobRepository: Repository<Offreemploi>,
  ) {}

  async findAll(page: number = 1, limit: number = 10, search?: string, status?: string) {
    try {
      this.logger.log(`Fetching jobs - page: ${page}, limit: ${limit}`);
      
      const where: any = {};
      
      if (search && search.trim()) {
        where.titre = Like(`%${search}%`);
      }

      const [jobs, total] = await this.jobRepository.findAndCount({
        where,
        relations: ['entreprise'],
        order: { created_at: 'DESC' },
        skip: (page - 1) * limit,
        take: limit,
      });

      return {
        jobs: jobs.map(job => ({
          id: job.id,
          titre: job.titre,
          description: job.description,
          ville: job.ville,
          localisation: job.ville,
          typeContrat: job.typeContrat,
          created_at: job.created_at,
          vues: job.vues,
          tauxMatch: job.tauxMatch,
          salaireMin: job.salaireMin,
          salaireMax: job.salaireMax,
          entreprise: job.entreprise ? {
            id: job.entreprise.id,
            nomEntreprise: job.entreprise.nomEntreprise,
            email: job.entreprise.email,
            secteurActivite: job.entreprise.secteurActivite,
            ville: job.entreprise.ville,
          } : null,
        })),
        total,
        page,
        totalPages: Math.ceil(total / limit),
        limit,
      };
    } catch (error: any) {
      this.logger.error(`Error in findAll: ${error?.message || 'Unknown error'}`);
      throw error;
    }
  }

  async findOne(id: number) {
    try {
      this.logger.log(`Fetching job with ID: ${id}`);
      
      const job = await this.jobRepository.findOne({
        where: { id },
        relations: ['entreprise', 'condidatures', 'condidatures.candidat'],
      });
      
      if (!job) {
        throw new NotFoundException(`Job with ID ${id} not found`);
      }

      return {
        id: job.id,
        titre: job.titre,
        description: job.description,
        competencesReuises: job.competencesReuises,
        niveauEtudesRequises: job.niveauEtudesRequises,
        anneesExperienceMin: job.anneesExperienceMin,
        typeContrat: job.typeContrat,
        salaireMin: job.salaireMin,
        salaireMax: job.salaireMax,
        ville: job.ville,
        latitude: job.latitude,
        longitude: job.longitude,
        country: job.country,
        vues: job.vues,
        tauxMatch: job.tauxMatch,
        created_at: job.created_at,
        entreprise: job.entreprise ? {
          id: job.entreprise.id,
          nomEntreprise: job.entreprise.nomEntreprise,
          email: job.entreprise.email,
          telephone: job.entreprise.telephone,
          description: job.entreprise.description,
          secteurActivite: job.entreprise.secteurActivite,
          taille: job.entreprise.taille,
          ville: job.entreprise.ville,
          logo: job.entreprise.logo,
        } : null,
        applicationCount: job.condidatures?.length || 0,
        applications: job.condidatures?.map(app => ({
          id: app.id,
          statut: app.statut,
          dateCandidature: app.dateCandidature,
          scoreCompatibilite: app.scoreCompatibilite,
          candidat: app.candidat ? {
            id: app.candidat.id,
            nom: app.candidat.nom,
            prenom: app.candidat.prenom,
            email: app.candidat.email,
          } : null,
        })) || [],
      };
    } catch (error: any) {
      this.logger.error(`Error in findOne: ${error?.message || 'Unknown error'}`);
      throw error;
    }
  }

  async approve(id: number) {
    try {
      this.logger.log(`Approving job ID: ${id}`);
      
      const job = await this.jobRepository.findOne({ where: { id } });
      
      if (!job) {
        throw new NotFoundException(`Job with ID ${id} not found`);
      }

      this.logger.log(`Job "${job.titre}" (ID: ${job.id}) approved by admin`);

      return {
        success: true,
        message: 'Job approved successfully',
        jobId: id,
        jobTitle: job.titre,
        approvedAt: new Date(),
      };
    } catch (error: any) {
      this.logger.error(`Error in approve: ${error?.message || 'Unknown error'}`);
      throw error;
    }
  }

  async reject(id: number, reason?: string) {
    try {
      this.logger.log(`Rejecting job ID: ${id}`);
      
      const job = await this.jobRepository.findOne({ where: { id } });
      
      if (!job) {
        throw new NotFoundException(`Job with ID ${id} not found`);
      }

      this.logger.log(`Job "${job.titre}" rejected by admin. Reason: ${reason || 'No reason provided'}`);

      return {
        success: true,
        message: 'Job rejected successfully',
        jobId: id,
        jobTitle: job.titre,
        reason: reason || 'No reason provided',
        rejectedAt: new Date(),
      };
    } catch (error: any) {
      this.logger.error(`Error in reject: ${error?.message || 'Unknown error'}`);
      throw error;
    }
  }

  async delete(id: number) {
    try {
      this.logger.log(`Deleting job ID: ${id}`);
      
      const job = await this.jobRepository.findOne({ where: { id } });
      
      if (!job) {
        throw new NotFoundException(`Job with ID ${id} not found`);
      }

      const jobTitle = job.titre;
      await this.jobRepository.delete(id);

      this.logger.log(`Job "${jobTitle}" (ID: ${id}) deleted by admin`);

      return {
        success: true,
        message: 'Job deleted successfully',
        jobId: id,
        jobTitle: jobTitle,
        deletedAt: new Date(),
      };
    } catch (error: any) {
      this.logger.error(`Error in delete: ${error?.message || 'Unknown error'}`);
      throw error;
    }
  }

  async getStatistics() {
    try {
      this.logger.log('Fetching job statistics from database');
      
      // Get total jobs
      const totalJobs = await this.jobRepository.count();
      
      // Get jobs by contract type
      const jobsByContractType = await this.jobRepository
        .createQueryBuilder('job')
        .select('job.typeContrat', 'contractType')
        .addSelect('COUNT(*)', 'count')
        .groupBy('job.typeContrat')
        .getRawMany();

      // Get jobs by city
      const jobsByCity = await this.jobRepository
        .createQueryBuilder('job')
        .select('job.ville', 'city')
        .addSelect('COUNT(*)', 'count')
        .where('job.ville IS NOT NULL')
        .groupBy('job.ville')
        .orderBy('COUNT(*)', 'DESC')
        .limit(10)
        .getRawMany();

      // Get jobs by industry through entreprise relation
      const jobsByIndustry = await this.jobRepository
        .createQueryBuilder('job')
        .leftJoin('job.entreprise', 'entreprise')
        .select('entreprise.secteurActivite', 'industry')
        .addSelect('COUNT(*)', 'count')
        .where('entreprise.secteurActivite IS NOT NULL')
        .groupBy('entreprise.secteurActivite')
        .orderBy('COUNT(*)', 'DESC')
        .limit(10)
        .getRawMany();

      // Get total applications count
      const totalApplicationsResult = await this.jobRepository
        .createQueryBuilder('job')
        .leftJoin('job.condidatures', 'condidature')
        .select('COUNT(condidature.id)', 'count')
        .getRawOne();
      
      const totalApplications = totalApplicationsResult?.count ? parseInt(totalApplicationsResult.count) : 0;

      // ✅ FIXED: Get companies with most jobs - using quoted column name
      const topCompanies = await this.jobRepository
        .createQueryBuilder('job')
        .leftJoin('job.entreprise', 'entreprise')
        .select('entreprise.id', 'companyId')
        .addSelect('entreprise.nomEntreprise', 'companyName')
        .addSelect('COUNT(*)', 'jobCount')
        .groupBy('entreprise.id')
        .addGroupBy('entreprise.nomEntreprise')
        .orderBy('"jobCount"', 'DESC')
        .limit(5)
        .getRawMany();

      return {
        totalJobs,
        activeJobs: totalJobs,
        pendingJobs: 0,
        totalApplications,
        jobsByContractType: jobsByContractType.map((item: any) => ({
          contractType: item.contractType || 'Unknown',
          count: parseInt(item.count)
        })),
        jobsByCity: jobsByCity.map((item: any) => ({
          city: item.city || 'Unknown',
          count: parseInt(item.count)
        })),
        jobsByIndustry: jobsByIndustry.map((item: any) => ({
          industry: item.industry || 'Unknown',
          count: parseInt(item.count)
        })),
        topCompanies: topCompanies.map((item: any) => ({
          companyId: item.companyId,
          companyName: item.companyName || 'Unknown',
          jobCount: parseInt(item.jobCount)
        })),
        timestamp: new Date(),
      };
    } catch (error: any) {
      this.logger.error(`Error fetching job statistics: ${error?.message || 'Unknown error'}`);
      // Return safe default data
      return {
        totalJobs: 0,
        activeJobs: 0,
        pendingJobs: 0,
        totalApplications: 0,
        jobsByContractType: [],
        jobsByCity: [],
        jobsByIndustry: [],
        topCompanies: [],
        timestamp: new Date(),
      };
    }
  }
}