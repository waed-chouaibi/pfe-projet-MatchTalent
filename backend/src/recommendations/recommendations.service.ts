import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { CreateRecommendationDto } from './dto/create-recommendation.dto';
import { UpdateRecommendationDto } from './dto/update-recommendation.dto';
import { Recommendation } from './entities/recommendation.entity';

@Injectable()
export class RecommendationsService {
    constructor(
        @InjectRepository(Recommendation)
        private recommendationRepository: Repository<Recommendation>,
    ) {}

    async create(createRecommendationDto: CreateRecommendationDto): Promise<Recommendation> {
        const recommendation = this.recommendationRepository.create(createRecommendationDto);
        return this.recommendationRepository.save(recommendation);
    }

    async findAll(): Promise<Recommendation[]> {
        return this.recommendationRepository.find({
            relations: ['candidat', 'offre', 'offre.entreprise'],
        });
    }

    async findByCandidat(candidatId: number): Promise<Recommendation[]> {
        return this.recommendationRepository.find({
            where: { candidatId },
            relations: ['offre', 'offre.entreprise'],
            order: { matchScore: 'DESC', createdAt: 'DESC' },
        });
    }

    async findOne(id: number): Promise<Recommendation> {
        const recommendation = await this.recommendationRepository.findOne({
            where: { id },
            relations: ['candidat', 'offre', 'offre.entreprise'],
        });
        if (!recommendation) {
            throw new NotFoundException(`Recommendation with ID ${id} not found`);
        }
        return recommendation;
    }

    async update(id: number, updateRecommendationDto: UpdateRecommendationDto): Promise<Recommendation> {
        const recommendation = await this.findOne(id);
        Object.assign(recommendation, updateRecommendationDto);
        return this.recommendationRepository.save(recommendation);
    }

    async markAsViewed(id: number): Promise<Recommendation> {
        return this.update(id, { isViewed: true });
    }

    async markAsApplied(id: number): Promise<Recommendation> {
        return this.update(id, { isApplied: true });
    }

    async remove(id: number): Promise<void> {
        const recommendation = await this.findOne(id);
        await this.recommendationRepository.remove(recommendation);
    }

    async getRecommendationsWithJobs(candidatId: number): Promise<any[]> {
        const recommendations = await this.recommendationRepository.find({
            where: { candidatId },
            relations: ['offre', 'offre.entreprise'],
            order: { matchScore: 'DESC' },
        });

        return recommendations.map(rec => {
            const offre = rec.offre;
            const entreprise = offre?.entreprise;
            
            // Calculate average salary
            const avgSalary = offre?.salaireMin && offre?.salaireMax 
                ? Math.round((offre.salaireMin + offre.salaireMax) / 2)
                : null;
            
            return {
                id: rec.id,
                jobId: offre?.id,
                title: offre?.titre || 'Unknown',
                company: entreprise?.nomEntreprise || 'Unknown',
                location: offre?.ville || 'Unknown',
                type: offre?.typeContrat || 'Full-time',
                salary: avgSalary ? `${avgSalary} €` : 'Negotiable',
                matchScore: rec.matchScore || offre?.tauxMatch || 75,
                tags: offre?.competencesReuises?.split(',').map(tag => tag.trim()) || [],
                logo: entreprise?.nomEntreprise?.substring(0, 2) || 'JD',
                isViewed: rec.isViewed,
                isApplied: rec.isApplied,
                reason: rec.reason,
            };
        });
    }
}