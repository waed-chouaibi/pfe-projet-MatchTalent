// src/entreprise/entreprise.service.ts - COMPLETE CORRECTED VERSION
import { Injectable, NotFoundException, BadRequestException } from '@nestjs/common';
import { CreateEntrepriseDto } from './dto/create-entreprise.dto';
import { UpdateEntrepriseDto } from './dto/update-entreprise.dto';
import { SearchCompaniesDto } from './dto/search-companies.dto';
import { InjectRepository } from '@nestjs/typeorm';
import { Entreprise } from './entities/entreprise.entity';
import { Offreemploi } from '../offreemploi/entities/offreemploi.entity';
import { DeepPartial, Repository, Like, Brackets } from 'typeorm';

@Injectable()
export class EntrepriseService {
  constructor(
    @InjectRepository(Entreprise) private entrepriseRepository: Repository<Entreprise>,
    @InjectRepository(Offreemploi) private offreemploiRepository: Repository<Offreemploi>,
  ) {}
  
  async create(createEntrepriseDto: CreateEntrepriseDto): Promise<Entreprise> {
    console.log('📝 EntrepriseService.create called for:', createEntrepriseDto.email);
    
    const existingCompany = await this.findByEmail(createEntrepriseDto.email);
    if (existingCompany) {
      throw new BadRequestException('Company with this email already exists');
    }
    
    const newEntrepriseData = {
      ...createEntrepriseDto,
      role: "company"
    };
    
    const newEntreprise = this.entrepriseRepository.create(newEntrepriseData as DeepPartial<Entreprise>);
    const saved = await this.entrepriseRepository.save(newEntreprise);
    console.log('✅ Entreprise saved successfully');
    
    return saved;
  }

  async findAll(searchDto?: SearchCompaniesDto): Promise<{ data: Entreprise[]; total: number }> {
    const { page = 1, limit = 10, sortBy = 'id', sortOrder = 'DESC', q, industry, location } = searchDto || {};
    
    const queryBuilder = this.entrepriseRepository.createQueryBuilder('entreprise')
      .leftJoinAndSelect('entreprise.offreemploi', 'offreemploi');

    if (q) {
      queryBuilder.andWhere(
        new Brackets(qb => {
          qb.where('entreprise.nomEntreprise ILIKE :search', { search: `%${q}%` })
            .orWhere('entreprise.description ILIKE :search', { search: `%${q}%` })
            .orWhere('entreprise.ville ILIKE :search', { search: `%${q}%` });
        })
      );
    }

    if (industry && industry !== 'all') {
      queryBuilder.andWhere('entreprise.secteurActivite = :industry', { industry });
    }

    if (location) {
      queryBuilder.andWhere('entreprise.ville ILIKE :location', { location: `%${location}%` });
    }

    // Map frontend sort fields to actual database columns
    const sortColumnMap: Record<string, string> = {
      'id': 'entreprise.id',
      'name': 'entreprise.nomEntreprise',
      'createdAt': 'entreprise.createdAt',
      'industry': 'entreprise.secteurActivite',
      'location': 'entreprise.ville',
    };
    
    const dbSortColumn = sortColumnMap[sortBy] || 'entreprise.id';
    queryBuilder.orderBy(dbSortColumn, sortOrder);

    const skip = (page - 1) * limit;
    queryBuilder.skip(skip).take(limit);

    const [data, total] = await queryBuilder.getManyAndCount();
    
    return { data, total };
  }

  async findOne(id: number): Promise<Entreprise> {
    const entreprise = await this.entrepriseRepository.findOne({
      where: { id },
      relations: ['offreemploi'],
    });
    
    if (!entreprise) {
      throw new NotFoundException(`Company with ID ${id} not found`);
    }
    
    return entreprise;
  }

  async update(id: number, updateEntrepriseDto: UpdateEntrepriseDto): Promise<Entreprise> {
    console.log('📝 EntrepriseService.update called for ID:', id);
    
    const updateData = { ...updateEntrepriseDto };
    
    const updateEntreprise = await this.entrepriseRepository.preload({
      ...updateData as DeepPartial<Entreprise>,
      id
    });
    
    if (!updateEntreprise) {
      throw new NotFoundException(`Company with ID ${id} not found`);
    }
    
    const saved = await this.entrepriseRepository.save(updateEntreprise);
    console.log('✅ Entreprise updated successfully');
    
    return saved;
  }

  async remove(id: number): Promise<number> {
    const entreprise = await this.entrepriseRepository.findOneBy({ id });
    if (!entreprise) {
      throw new NotFoundException(`Company with ID ${id} not found`);
    }
    await this.entrepriseRepository.delete(id);
    return id;
  }

  async findByEmail(email: string): Promise<Entreprise | null> {
    return this.entrepriseRepository.findOne({ where: { email } });
  }

  async searchByName(query: string, limit: number = 10): Promise<Entreprise[]> {
    return this.entrepriseRepository.find({
      where: { nomEntreprise: Like(`%${query}%`) },
      take: limit,
      order: { nomEntreprise: 'ASC' },
    });
  }

  async findByIndustry(industry: string): Promise<Entreprise[]> {
    return this.entrepriseRepository.find({
      where: { secteurActivite: industry },
      relations: ['offreemploi'],
    });
  }

  async getIndustries(): Promise<string[]> {
    const result = await this.entrepriseRepository
      .createQueryBuilder('entreprise')
      .select('DISTINCT entreprise.secteurActivite', 'industry')
      .where('entreprise.secteurActivite IS NOT NULL')
      .andWhere('entreprise.secteurActivite != :empty', { empty: '' })
      .orderBy('industry', 'ASC')
      .getRawMany();
    
    const industries = result.map(r => r.industry).filter(Boolean);
    
    if (industries.length === 0) {
      return ['Technology', 'Finance', 'Healthcare', 'Education', 'Retail', 'Manufacturing', 'Consulting'];
    }
    
    return industries;
  }

  async getJobsByCompanyId(companyId: number): Promise<Offreemploi[]> {
    console.log('📝 Getting jobs for company ID:', companyId);
    
    const entreprise = await this.entrepriseRepository.findOne({ 
      where: { id: companyId }
    });
    
    if (!entreprise) {
      throw new NotFoundException(`Company with ID ${companyId} not found`);
    }
    
    const jobs = await this.offreemploiRepository.find({
      where: { entreprise: { id: companyId } },
      relations: ['entreprise'],
      order: { created_at: 'DESC' }, // ✅ FIXED: use 'created_at' not 'createdAt'
    });
    
    console.log(`✅ Found ${jobs.length} jobs for company ${companyId}`);
    return jobs;
  }

  async getJobsByCompany(companyId: number): Promise<Offreemploi[]> {
    console.log('📝 Getting jobs for company ID:', companyId);
    
    const jobs = await this.offreemploiRepository.find({
      where: { entreprise: { id: companyId } },
      relations: ['entreprise'],
      order: { created_at: 'DESC' }, // ✅ FIXED: use 'created_at' not 'createdAt'
    });
    
    console.log(`✅ Found ${jobs.length} jobs for company ${companyId}`);
    return jobs;
  }
}