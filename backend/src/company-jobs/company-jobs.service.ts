// src/company-jobs/company-jobs.service.ts
import { Injectable, NotFoundException, UnauthorizedException, BadRequestException } from '@nestjs/common';
import { CreateCompanyJobDto } from './dto/create-company-job.dto';
import { UpdateCompanyJobDto } from './dto/update-company-job.dto';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Offreemploi } from '../offreemploi/entities/offreemploi.entity';
import { Entreprise } from '../entreprise/entities/entreprise.entity';
import { Utilisateur } from '../utilisateur/entities/utilisateur.entity';

interface FindAllFilters {
  page: number;
  limit: number;
  search?: string;
  location?: string;
  typeContrat?: string;
}

@Injectable()
export class CompanyJobsService {
  constructor(
    @InjectRepository(Offreemploi)
    private offreemploiRepository: Repository<Offreemploi>,
    @InjectRepository(Entreprise)
    private entrepriseRepository: Repository<Entreprise>,
    @InjectRepository(Utilisateur)
    private utilisateurRepository: Repository<Utilisateur>,
  ) {}

  async create(createCompanyJobDto: CreateCompanyJobDto, userId: number): Promise<Offreemploi> {
    console.log('='.repeat(60));
    console.log('🔍 [CREATE JOB] START');
    console.log('='.repeat(60));
    console.log('📝 DTO:', JSON.stringify(createCompanyJobDto, null, 2));
    console.log('👤 User ID from JWT:', userId);
    
    // Find the entreprise using the user ID
    const entreprise = await this.entrepriseRepository.findOne({
      where: { id: userId },
    });

    if (!entreprise) {
      console.error(`❌ Entreprise with ID ${userId} NOT FOUND!`);
      
      const allEntreprises = await this.entrepriseRepository.find();
      console.log(`📊 Total entreprises in database: ${allEntreprises.length}`);
      if (allEntreprises.length > 0) {
        console.log('📋 Existing entreprises:', allEntreprises.map(e => ({ id: e.id, name: e.nomEntreprise })));
      } else {
        console.error('⚠️ CRITICAL: No entreprises found in database!');
      }
      
      throw new NotFoundException(`Company profile not found for user ${userId}. Please register as a company first.`);
    }
    
    console.log(`✅ Entreprise found: ${entreprise.nomEntreprise} (ID: ${entreprise.id})`);
    
    // Parse salary
    let salaireMin = 0;
    let salaireMax = 0;
    if (createCompanyJobDto.salaire) {
      const salaryStr = createCompanyJobDto.salaire.replace(/€/g, '').replace(/k/g, '000');
      const parts = salaryStr.split('-').map(p => parseInt(p.trim()));
      if (parts.length === 2) {
        salaireMin = parts[0];
        salaireMax = parts[1];
      } else if (parts.length === 1) {
        salaireMin = parts[0];
        salaireMax = parts[0];
      }
    }
    console.log(`💰 Salary: ${salaireMin} - ${salaireMax}`);

    // Create the job object
    const jobData = {
      titre: createCompanyJobDto.titre,
      description: createCompanyJobDto.description,
      ville: createCompanyJobDto.lieu,
      typeContrat: createCompanyJobDto.typeContrat,
      salaireMin: salaireMin,
      salaireMax: salaireMax,
      competencesReuises: createCompanyJobDto.competencesReuises || '',
      niveauEtudesRequises: createCompanyJobDto.niveauEtudesRequises || '',
      anneesExperienceMin: createCompanyJobDto.anneesExperienceMin || 0,
      vues: 0,
      tauxMatch: 75,
      entreprise: entreprise,
    };

    console.log('📦 Creating job with data:', JSON.stringify({
      titre: jobData.titre,
      ville: jobData.ville,
      typeContrat: jobData.typeContrat,
    }, null, 2));

    const newJob = this.offreemploiRepository.create(jobData);
    const savedJob = await this.offreemploiRepository.save(newJob);
    
    console.log(`✅ Job SAVED successfully with ID: ${savedJob.id}`);
    console.log(`✅ Entreprise ID in saved job: ${savedJob.entreprise?.id}`);
    console.log('='.repeat(60));
    
    // Return the saved job directly (it already has the entreprise relation)
    return savedJob;
  }

  async findAllWithFilters(filters: FindAllFilters): Promise<{
    data: Offreemploi[];
    total: number;
    page: number;
    limit: number;
    totalPages: number;
  }> {
    const { page = 1, limit = 10, search, location, typeContrat } = filters;
    
    console.log(`🔍 [GET JOBS] Fetching jobs with filters:`, filters);
    
    const queryBuilder = this.offreemploiRepository
      .createQueryBuilder('job')
      .leftJoinAndSelect('job.entreprise', 'entreprise')
      .orderBy('job.created_at', 'DESC');

    if (search && search.trim()) {
      queryBuilder.andWhere('job.titre ILIKE :search', { search: `%${search}%` });
    }

    if (location && location.trim()) {
      queryBuilder.andWhere('job.ville ILIKE :location', { location: `%${location}%` });
    }

    if (typeContrat && typeContrat !== 'all') {
      queryBuilder.andWhere('job.typeContrat = :typeContrat', { typeContrat });
    }

    const total = await queryBuilder.getCount();
    const data = await queryBuilder
      .skip((page - 1) * limit)
      .take(limit)
      .getMany();

    console.log(`📊 [GET JOBS] Found ${total} total jobs, returning ${data.length}`);

    return {
      data,
      total,
      page,
      limit,
      totalPages: Math.ceil(total / limit),
    };
  }

  async findAll(): Promise<Offreemploi[]> {
    console.log(`🔍 [GET ALL JOBS] Fetching all jobs...`);
    
    const jobs = await this.offreemploiRepository.find({
      relations: ['entreprise'],
      order: { created_at: 'DESC' },
    });
    
    console.log(`📋 [GET ALL JOBS] Found ${jobs.length} jobs in database`);
    
    if (jobs.length === 0) {
      console.warn('⚠️ No jobs found in offreemploi table!');
    }
    
    return jobs;
  }

  async findOne(id: number): Promise<Offreemploi> {
    console.log(`🔍 [FIND ONE] Looking for job with ID: ${id}`);
    
    const job = await this.offreemploiRepository.findOne({
      where: { id },
      relations: ['entreprise'],
    });
    
    if (!job) {
      console.error(`❌ [FIND ONE] Job with ID ${id} not found`);
      throw new NotFoundException(`Job with ID ${id} not found`);
    }
    
    console.log(`✅ [FIND ONE] Job found: ${job.titre}`);
    return job;
  }

  async update(id: number, updateCompanyJobDto: UpdateCompanyJobDto, userId: number): Promise<Offreemploi> {
    console.log(`🔍 [UPDATE JOB] Updating job ID: ${id}`);
    
    const job = await this.findOne(id);
    
    if (job.entreprise?.id !== userId) {
      throw new UnauthorizedException('You do not have permission to modify this job');
    }
    
    if (updateCompanyJobDto.titre) job.titre = updateCompanyJobDto.titre;
    if (updateCompanyJobDto.description) job.description = updateCompanyJobDto.description;
    if (updateCompanyJobDto.lieu) job.ville = updateCompanyJobDto.lieu;
    if (updateCompanyJobDto.typeContrat) job.typeContrat = updateCompanyJobDto.typeContrat;
    
    if (updateCompanyJobDto.salaire) {
      const salaryStr = updateCompanyJobDto.salaire.replace(/€/g, '').replace(/k/g, '000');
      const parts = salaryStr.split('-').map(p => parseInt(p.trim()));
      if (parts.length === 2) {
        job.salaireMin = parts[0];
        job.salaireMax = parts[1];
      } else if (parts.length === 1) {
        job.salaireMin = parts[0];
        job.salaireMax = parts[0];
      }
    }
    
    const updated = await this.offreemploiRepository.save(job);
    console.log(`✅ [UPDATE JOB] Job updated`);
    return updated;
  }

  async remove(id: number, userId: number): Promise<{ message: string; id: number }> {
    console.log(`🔍 [DELETE JOB] Deleting job ID: ${id}`);
    
    const job = await this.findOne(id);
    
    if (job.entreprise?.id !== userId) {
      throw new UnauthorizedException('You do not have permission to delete this job');
    }
    
    const result = await this.offreemploiRepository.delete(id);
    if (result.affected === 0) {
      throw new NotFoundException(`Job with ID ${id} not found`);
    }
    
    console.log(`✅ [DELETE JOB] Job deleted`);
    return { message: 'Job deleted successfully', id };
  }

  async findByCompanyId(entrepriseId: number): Promise<Offreemploi[]> {
    console.log(`🔍 [GET COMPANY JOBS] Fetching jobs for company ID: ${entrepriseId}`);
    
    const company = await this.entrepriseRepository.findOne({
      where: { id: entrepriseId },
    });
    
    if (!company) {
      console.error(`❌ Company with ID ${entrepriseId} not found in database`);
      return [];
    }
    
    console.log(`✅ Company found: ${company.nomEntreprise}`);
    
    const jobs = await this.offreemploiRepository.find({
      where: { entreprise: { id: entrepriseId } },
      relations: ['entreprise'],
      order: { created_at: 'DESC' },
    });
    
    console.log(`📋 [GET COMPANY JOBS] Found ${jobs.length} jobs for company ${entrepriseId}`);
    
    if (jobs.length === 0) {
      console.warn(`⚠️ No jobs found for company ${entrepriseId}`);
      const totalJobs = await this.offreemploiRepository.count();
      console.log(`📊 Total jobs in database across all companies: ${totalJobs}`);
    }
    
    return jobs;
  }

  async diagnosticCheck(): Promise<any> {
    console.log('🔍 Running database diagnostic check...');
    
    const totalJobs = await this.offreemploiRepository.count();
    const totalCompanies = await this.entrepriseRepository.count();
    const totalUsers = await this.utilisateurRepository.count();
    
    const allJobs = await this.offreemploiRepository.find({
      relations: ['entreprise'],
      order: { created_at: 'DESC' },
      take: 20,
    });
    
    const allCompanies = await this.entrepriseRepository.find({
      select: ['id', 'nomEntreprise', 'email'],
    });
    
    console.log('\n📊 DIAGNOSTIC RESULTS:');
    console.log(`   Total Users: ${totalUsers}`);
    console.log(`   Total Companies: ${totalCompanies}`);
    console.log(`   Total Jobs: ${totalJobs}`);
    console.log(`   Companies:`, allCompanies);
    console.log(`   Jobs:`, allJobs.map(j => ({
      id: j.id,
      titre: j.titre,
      entrepriseId: j.entreprise?.id,
      entrepriseName: j.entreprise?.nomEntreprise,
    })));
    
    return {
      totalUsers,
      totalCompanies,
      totalJobs,
      companies: allCompanies,
      jobs: allJobs.map(j => ({
        id: j.id,
        titre: j.titre,
        entrepriseId: j.entreprise?.id,
        entrepriseName: j.entreprise?.nomEntreprise,
        createdAt: j.created_at,
      })),
    };
  }
}

