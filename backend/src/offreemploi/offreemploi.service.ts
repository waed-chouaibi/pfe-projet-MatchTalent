// src/offreemploi/offreemploi.service.ts - COMPLETE CORRECTED VERSION
import { Injectable, NotFoundException, BadRequestException } from '@nestjs/common';
import { CreateOffreemploiDto } from './dto/create-offreemploi.dto';
import { UpdateOffreemploiDto } from './dto/update-offreemploi.dto';
import { InjectRepository } from '@nestjs/typeorm';
import { Offreemploi } from './entities/offreemploi.entity';
import { Entreprise } from '../entreprise/entities/entreprise.entity';
import { Repository, Like, FindOptionsWhere } from 'typeorm';

interface FindAllOptions {
  page: number;
  limit: number;
  search?: string;
  location?: string;
  typeContrat?: string;
}

@Injectable()
export class OffreemploiService {
  constructor(
    @InjectRepository(Offreemploi) private offreemploiRepository: Repository<Offreemploi>,
    @InjectRepository(Entreprise) private entrepriseRepository: Repository<Entreprise>,
  ) {}

  async create(createOffreemploiDto: CreateOffreemploiDto): Promise<Offreemploi> {
    const entreprise = await this.entrepriseRepository.findOne({
      where: { id: createOffreemploiDto.entrepriseId }
    });

    if (!entreprise) {
      throw new BadRequestException(`Entreprise with ID ${createOffreemploiDto.entrepriseId} not found`);
    }

    const newoffre = this.offreemploiRepository.create({
      titre: createOffreemploiDto.titre,
      description: createOffreemploiDto.description,
      competencesReuises: createOffreemploiDto.competencesReuises,
      niveauEtudesRequises: createOffreemploiDto.niveauEtudesRequises,
      anneesExperienceMin: createOffreemploiDto.anneesExperienceMin,
      typeContrat: createOffreemploiDto.typeContrat,
      salaireMin: createOffreemploiDto.salaireMin,
      salaireMax: createOffreemploiDto.salaireMax,
      ville: createOffreemploiDto.ville,
      latitude: createOffreemploiDto.latitude,
      longitude: createOffreemploiDto.longitude,
      country: createOffreemploiDto.country,
      entreprise: entreprise,
      vues: 0,
      tauxMatch: 75,
    });

    const saved = await this.offreemploiRepository.save(newoffre);
    return this.findOne(saved.id);
  }

  async findAll(options: FindAllOptions): Promise<{ data: Offreemploi[]; total: number; page: number; limit: number }> {
    const { page = 1, limit = 10, search, location, typeContrat } = options;
    
    const where: FindOptionsWhere<Offreemploi> = {};
    
    if (search && search.trim()) {
      where.titre = Like(`%${search}%`);
    }
    
    if (location && location.trim()) {
      where.ville = Like(`%${location}%`);
    }
    
    if (typeContrat && typeContrat !== 'all') {
      where.typeContrat = typeContrat;
    }

    const [data, total] = await this.offreemploiRepository.findAndCount({
      where,
      relations: ['entreprise'],
      order: { created_at: 'DESC' }, // ✅ FIXED: use 'created_at' not 'createdAt'
      skip: (page - 1) * limit,
      take: limit,
    });

    return {
      data,
      total,
      page,
      limit,
    };
  }

  async findOne(id: number): Promise<Offreemploi> {
    const offer = await this.offreemploiRepository.findOne({
      where: { id },
      relations: ['entreprise'],
    });
    
    if (!offer) {
      throw new NotFoundException(`Job offer with ID ${id} not found`);
    }
    
    return offer;
  }

  async update(id: number, updateOffreemploiDto: UpdateOffreemploiDto): Promise<Offreemploi> {
    await this.findOne(id);
    
    if (updateOffreemploiDto.entrepriseId) {
      const entreprise = await this.entrepriseRepository.findOne({
        where: { id: updateOffreemploiDto.entrepriseId }
      });
      if (!entreprise) {
        throw new BadRequestException(`Entreprise with ID ${updateOffreemploiDto.entrepriseId} not found`);
      }
    }
    
    await this.offreemploiRepository.update(id, updateOffreemploiDto);
    return this.findOne(id);
  }

  async remove(id: number): Promise<void> {
    const result = await this.offreemploiRepository.delete(id);
    if (result.affected === 0) {
      throw new NotFoundException(`Job offer with ID ${id} not found`);
    }
  }

  async search(query: string): Promise<Offreemploi[]> {
    if (!query || query.trim() === '') {
      return this.offreemploiRepository.find({
        relations: ['entreprise'],
        order: { created_at: 'DESC' }, // ✅ FIXED: use 'created_at' not 'createdAt'
        take: 20,
      });
    }

    return this.offreemploiRepository.find({
      where: [
        { titre: Like(`%${query}%`) },
        { description: Like(`%${query}%`) },
        { competencesReuises: Like(`%${query}%`) },
      ],
      relations: ['entreprise'],
      order: { created_at: 'DESC' }, // ✅ FIXED: use 'created_at' not 'createdAt'
      take: 20,
    });
  }

  async findByLocation(ville: string): Promise<Offreemploi[]> {
    if (!ville || ville.trim() === '') {
      return this.offreemploiRepository.find({
        relations: ['entreprise'],
        order: { created_at: 'DESC' }, // ✅ FIXED: use 'created_at' not 'createdAt'
        take: 20,
      });
    }

    return this.offreemploiRepository.find({
      where: { ville: Like(`%${ville}%`) },
      relations: ['entreprise'],
      order: { created_at: 'DESC' }, // ✅ FIXED: use 'created_at' not 'createdAt'
      take: 20,
    });
  }

  async incrementViews(id: number): Promise<Offreemploi> {
    const offer = await this.findOne(id);
    offer.vues += 1;
    await this.offreemploiRepository.save(offer);
    return offer;
  }

  async findByCompany(companyId: number): Promise<Offreemploi[]> {
    return this.offreemploiRepository.find({
      where: { entreprise: { id: companyId } },
      relations: ['entreprise', 'condidatures'],
      order: { created_at: 'DESC' }, // ✅ FIXED: use 'created_at' not 'createdAt'
    });
  }
}
