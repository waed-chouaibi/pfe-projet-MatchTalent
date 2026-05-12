// src/jobsbylocation/jobsbylocation.service.ts
import { Injectable, Logger } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository, Brackets } from 'typeorm';
import { Offreemploi } from '../offreemploi/entities/offreemploi.entity';
import { SmartSearchDto } from './dto/smart-search.dto';
import { GeolocationService } from '../geolocation/geolocation.service';

@Injectable()
export class JobsbylocationService {
  private readonly logger = new Logger(JobsbylocationService.name);

  constructor(
    @InjectRepository(Offreemploi)
    private offreRepository: Repository<Offreemploi>,
    private geolocationService: GeolocationService,
  ) {}

  async smartSearch(searchDto: SmartSearchDto): Promise<any> {
    const search = searchDto.search || undefined;
    const lat = searchDto.lat;
    const lng = searchDto.lng;
    const radius = searchDto.radius || 50;
    const city = searchDto.city || undefined;
    const country = searchDto.country || undefined;
    const page = searchDto.page || 1;
    const limit = searchDto.limit || 20;
    const sortBy = searchDto.sortBy || 'distance';
    
    let queryBuilder = this.offreRepository
      .createQueryBuilder('job')
      .leftJoinAndSelect('job.entreprise', 'entreprise');

    let useDistanceFilter = false;
    let userLat = lat;
    let userLng = lng;
    let distanceFormula: string | null = null;

    // PRIORITY 1: Search term overrides everything
    if (search && search.trim()) {
      this.applyGlobalSearch(queryBuilder, search);
      useDistanceFilter = false;
    } 
    // PRIORITY 2: Use coordinates if provided
    else if (lat && lng) {
      useDistanceFilter = true;
      distanceFormula = this.applyDistanceFilter(queryBuilder, lat, lng, radius);
    }
    // PRIORITY 3: Geocode city name
    else if (city) {
      const coordinates = await this.geolocationService.geocodeCity(city, country);
      if (coordinates) {
        userLat = coordinates.lat;
        userLng = coordinates.lng;
        useDistanceFilter = true;
        distanceFormula = this.applyDistanceFilter(queryBuilder, userLat, userLng, radius);
        
        if (coordinates.country) {
          queryBuilder.andWhere('job.country = :country', { country: coordinates.country });
        }
      } else {
        queryBuilder.andWhere('LOWER(job.ville) LIKE LOWER(:city)', { city: `%${city}%` });
      }
    }
    else if (country) {
      queryBuilder.andWhere('job.country = :country', { country });
    }

    // Apply sorting
    this.applySorting(queryBuilder, sortBy, useDistanceFilter, distanceFormula);

    // Pagination
    const total = await queryBuilder.getCount();
    const skip = (page - 1) * limit;
    queryBuilder.skip(skip).take(limit);

    const jobs = await queryBuilder.getMany();

    // Transform results with distances
    const transformedJobs = jobs.map(job => {
      let distance: number | null = null;
      
      if (useDistanceFilter && userLat && userLng && job.latitude && job.longitude) {
        distance = this.geolocationService.calculateDistance(
          userLat, userLng, job.latitude, job.longitude
        );
      }
      
      return {
        id: job.id,
        title: job.titre,
        description: job.description?.substring(0, 200),
        company: job.entreprise?.nomEntreprise || 'Unknown Company',
        companyId: job.entreprise?.id,
        city: job.ville,
        country: job.country,
        latitude: job.latitude,
        longitude: job.longitude,
        distance: distance ? Math.round(distance * 10) / 10 : null,
        distanceText: distance ? `${Math.round(distance)} km away` : null,
        salary: `€${job.salaireMin}k - €${job.salaireMax}k`,
        salaryMin: job.salaireMin,
        salaryMax: job.salaireMax,
        type: job.typeContrat,
        experienceRequired: job.anneesExperienceMin,
        educationLevel: job.niveauEtudesRequises,
        skills: job.competencesReuises?.split(',').map(s => s.trim()) || [],
        matchScore: job.tauxMatch,
        postedDate: job.created_at,
        postedRelative: this.getRelativeTime(job.created_at),
        views: job.vues,
        logo: job.entreprise?.nomEntreprise?.charAt(0) || '🏢',
        isRemote: job.ville?.toLowerCase() === 'remote',
      };
    });

    return {
      success: true,
      data: {
        jobs: transformedJobs,
        total,
        page,
        limit,
        totalPages: Math.ceil(total / limit),
        filters: {
          search: search || undefined,
          location: useDistanceFilter && userLat && userLng ? {
            lat: userLat,
            lng: userLng,
            radius: radius,
          } : undefined,
          city: city || undefined,
          country: country || undefined,
        },
      },
    };
  }

  private applyGlobalSearch(queryBuilder: any, searchTerm: string): void {
    const searchPattern = `%${searchTerm.toLowerCase()}%`;
    
    queryBuilder.andWhere(
      new Brackets(qb => {
        qb.where('LOWER(job.titre) LIKE :search')
          .orWhere('LOWER(job.description) LIKE :search')
          .orWhere('LOWER(job.ville) LIKE :search')
          .orWhere('LOWER(job.country) LIKE :search')
          .orWhere('LOWER(job.competencesReuises) LIKE :search')
          .orWhere('LOWER(entreprise.nomEntreprise) LIKE :search');
      }),
      { search: searchPattern }
    );
  }

  private applyDistanceFilter(queryBuilder: any, lat: number, lng: number, radiusKm: number): string {
    // ✅ Haversine formula in SQL
    const haversineFormula = `
      (6371 * acos(
        cos(radians(:lat)) * cos(radians(job.latitude)) *
        cos(radians(job.longitude) - radians(:lng)) +
        sin(radians(:lat)) * sin(radians(job.latitude))
      ))
    `;
    
    queryBuilder
      .addSelect(`${haversineFormula}`, 'distance')
      .andWhere('job.latitude IS NOT NULL AND job.longitude IS NOT NULL')
      .andWhere(`${haversineFormula} <= :radius`)
      .setParameters({ lat, lng, radius: radiusKm });
    
    return haversineFormula;
  }

  private applySorting(
    queryBuilder: any, 
    sortBy: string, 
    useDistanceFilter: boolean,
    distanceFormula?: string | null
  ): void {
    switch (sortBy) {
      case 'distance':
        if (useDistanceFilter && distanceFormula) {
          queryBuilder.orderBy('distance', 'ASC');
        } else {
          queryBuilder.orderBy('job.id', 'DESC');
        }
        break;
      case 'match_score':
        queryBuilder.orderBy('job.tauxMatch', 'DESC').addOrderBy('job.id', 'DESC');
        break;
      case 'salary_desc':
        queryBuilder.orderBy('job.salaireMax', 'DESC').addOrderBy('job.id', 'DESC');
        break;
      case 'salary_asc':
        queryBuilder.orderBy('job.salaireMin', 'ASC').addOrderBy('job.id', 'DESC');
        break;
      case 'date':
        queryBuilder.orderBy('job.created_at', 'DESC').addOrderBy('job.id', 'DESC');
        break;
      default:
        if (useDistanceFilter && distanceFormula) {
          queryBuilder.orderBy('distance', 'ASC');
        } else {
          queryBuilder.orderBy('job.tauxMatch', 'DESC').addOrderBy('job.id', 'DESC');
        }
    }
  }

  private getRelativeTime(date: Date): string {
    if (!date) return 'Recently';
    const now = new Date();
    const diffDays = Math.floor((now.getTime() - new Date(date).getTime()) / (1000 * 60 * 60 * 24));
    if (diffDays === 0) return 'Today';
    if (diffDays === 1) return 'Yesterday';
    if (diffDays < 7) return `${diffDays} days ago`;
    if (diffDays < 30) return `${Math.floor(diffDays / 7)} weeks ago`;
    return `${Math.floor(diffDays / 30)} months ago`;
  }

  async findAll() {
    return this.offreRepository.find({
      relations: ['entreprise'],
      order: { id: 'DESC' },
    });
  }

  async findOne(id: number) {
    return this.offreRepository.findOne({
      where: { id },
      relations: ['entreprise'],
    });
  }
}