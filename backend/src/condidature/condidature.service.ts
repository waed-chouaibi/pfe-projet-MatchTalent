// src/condidature/condidature.service.ts - COMPLETE CORRECTED VERSION
import { Injectable, NotFoundException, BadRequestException } from '@nestjs/common';
import { CreateCondidatureDto } from './dto/create-condidature.dto';
import { UpdateCondidatureDto } from './dto/update-condidature.dto';
import { InjectRepository } from '@nestjs/typeorm';
import { Condidature } from './entities/condidature.entity';
import { Offreemploi } from '../offreemploi/entities/offreemploi.entity';
import { Candidat } from '../candidat/entities/candidat.entity';
import { Repository } from 'typeorm';

@Injectable()
export class CondidatureService {
  constructor(
    @InjectRepository(Condidature) private condidatureRepository: Repository<Condidature>,
    @InjectRepository(Offreemploi) private offreemploiRepository: Repository<Offreemploi>,
    @InjectRepository(Candidat) private candidatRepository: Repository<Candidat>,
  ) {}

  async create(createCondidatureDto: CreateCondidatureDto): Promise<Condidature> {
    // Check if job offer ID is provided
    if (!createCondidatureDto.offreemploiId) {
      throw new BadRequestException('Job offer ID is required');
    }
    
    // Get the job offer
    const offre = await this.offreemploiRepository.findOne({
      where: { id: createCondidatureDto.offreemploiId }
    });
    
    if (!offre) {
      throw new BadRequestException('Job offer not found');
    }
    
    // Get the candidate - REQUIRED for application
    if (!createCondidatureDto.candidatId) {
      throw new BadRequestException('Candidate ID is required');
    }
    
    const candidat = await this.candidatRepository.findOne({
      where: { id: createCondidatureDto.candidatId }
    });
    
    if (!candidat) {
      throw new BadRequestException('Candidate not found');
    }
    
    // Check if already applied
    const existingApplication = await this.condidatureRepository.findOne({
      where: {
        offreemploi: { id: createCondidatureDto.offreemploiId },
        candidat: { id: createCondidatureDto.candidatId }
      }
    });
    
    if (existingApplication) {
      throw new BadRequestException('You have already applied for this position');
    }
    
    // ✅ FIXED: Create new application with non-null values
    const newCondidature = new Condidature();
    newCondidature.offreemploi = offre;
    newCondidature.candidat = candidat; // candidat is guaranteed to be non-null here
    newCondidature.dateCandidature = createCondidatureDto.dateCandidature || new Date();
    newCondidature.statut = createCondidatureDto.statut || 'pending';
    newCondidature.scoreCompatibilite = createCondidatureDto.scoreCompatibilite || 75;
    
    return this.condidatureRepository.save(newCondidature);
  }

  async findAll(): Promise<Condidature[]> {
    const condidature = await this.condidatureRepository.find({
      relations: ['offreemploi', 'candidat', 'offreemploi.entreprise']
    });
    if (condidature.length === 0) {
      throw new NotFoundException("No applications found");
    }
    return condidature;
  }

  // ✅ FIND BY CANDIDATE ID
  async findByCandidate(candidatId: number): Promise<Condidature[]> {
    const applications = await this.condidatureRepository.find({
      where: {
        candidat: { id: candidatId }
      },
      relations: ['offreemploi', 'offreemploi.entreprise', 'candidat'],
      order: {
        dateCandidature: 'DESC'
      }
    });
    return applications;
  }

  // ✅ FIND BY JOB OFFER ID
  async findByJobOffer(offreId: number): Promise<Condidature[]> {
    const applications = await this.condidatureRepository.find({
      where: {
        offreemploi: { id: offreId }
      },
      relations: ['offreemploi', 'candidat', 'offreemploi.entreprise'],
      order: {
        dateCandidature: 'DESC'
      }
    });
    return applications;
  }

  // ✅ FIND BY JOB OFFER AND CANDIDATE
  async findByJobAndCandidate(offreId: number, candidatId: number): Promise<Condidature | null> {
    const application = await this.condidatureRepository.findOne({
      where: {
        offreemploi: { id: offreId },
        candidat: { id: candidatId }
      },
      relations: ['offreemploi', 'candidat']
    });
    return application;
  }

  async findOne(id: number): Promise<Condidature> {
    const condidature = await this.condidatureRepository.findOne({
      where: { id },
      relations: ['offreemploi', 'candidat', 'offreemploi.entreprise']
    });
    if (!condidature) {
      throw new NotFoundException(`Application with ID ${id} not found`);
    }
    return condidature;
  }

  async update(id: number, updateCondidatureDto: UpdateCondidatureDto): Promise<Condidature> {
    const condidature = await this.findOne(id);
    
    if (updateCondidatureDto.statut) {
      condidature.statut = updateCondidatureDto.statut;
    }
    
    if (updateCondidatureDto.scoreCompatibilite) {
      condidature.scoreCompatibilite = updateCondidatureDto.scoreCompatibilite;
    }
    
    return this.condidatureRepository.save(condidature);
  }

  async remove(id: number): Promise<number> {
    const condidature = await this.condidatureRepository.findOneBy({ id });
    if (!condidature) {
      throw new NotFoundException(`Application with ID ${id} not found`);
    }
    await this.condidatureRepository.delete(id);
    return id;
  }
}