// src/savedjobs/savedjobs.service.ts
import { Injectable, NotFoundException, ConflictException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { SavedJob } from './entities/savedjob.entity';
import { Offreemploi } from '../offreemploi/entities/offreemploi.entity';
import { Candidat } from '../candidat/entities/candidat.entity';

@Injectable()
export class SavedjobsService {
  constructor(
    @InjectRepository(SavedJob)
    private savedJobRepository: Repository<SavedJob>,
    @InjectRepository(Offreemploi)
    private offreRepository: Repository<Offreemploi>,
    @InjectRepository(Candidat)
    private candidatRepository: Repository<Candidat>,
  ) {}

  async create(candidatId: number, jobId: number): Promise<SavedJob> {
    // Check if already saved
    const existing = await this.savedJobRepository.findOne({
      where: { candidat_id: candidatId, job_id: jobId }
    });
    
    if (existing) {
      throw new ConflictException('Job already saved');
    }
    
    // Check if job exists
    const job = await this.offreRepository.findOne({
      where: { id: jobId },
      relations: ['entreprise']
    });
    
    if (!job) {
      throw new NotFoundException('Job not found');
    }
    
    const savedJob = this.savedJobRepository.create({
      candidat_id: candidatId,
      job_id: jobId,
      saved_date: new Date()
    });
    
    return this.savedJobRepository.save(savedJob);
  }

  async findAll(candidatId: number): Promise<any[]> {
    const savedJobs = await this.savedJobRepository.find({
      where: { candidat_id: candidatId },
      relations: ['job', 'job.entreprise'],
      order: { saved_date: 'DESC' }
    });
    
    return savedJobs.map(saved => ({
      id: saved.job.id,
      jobId: saved.job.id,
      title: saved.job.titre,
      company: saved.job.entreprise?.nomEntreprise || 'Unknown Company',
      location: saved.job.ville,
      type: saved.job.typeContrat,
      salary: `€${saved.job.salaireMin}k - €${saved.job.salaireMax}k`,
      savedDate: saved.saved_date,
      matchScore: Math.floor(Math.random() * 30) + 70,
      tags: saved.job.competencesReuises?.split(',').slice(0, 3).map(s => s.trim()) || [],
      logo: saved.job.entreprise?.nomEntreprise?.charAt(0) || 'C'
    }));
  }

  async remove(candidatId: number, jobId: number): Promise<void> {
    const savedJob = await this.savedJobRepository.findOne({
      where: { candidat_id: candidatId, job_id: jobId }
    });
    
    if (!savedJob) {
      throw new NotFoundException('Saved job not found');
    }
    
    await this.savedJobRepository.delete(savedJob.id);
  }

  async isSaved(candidatId: number, jobId: number): Promise<boolean> {
    const savedJob = await this.savedJobRepository.findOne({
      where: { candidat_id: candidatId, job_id: jobId }
    });
    return !!savedJob;
  }
}