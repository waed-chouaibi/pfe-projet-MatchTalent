import { Injectable, NotFoundException, Logger } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Condidature } from '../../condidature/entities/condidature.entity';

@Injectable()
export class AdminApplicationsService {
  private readonly logger = new Logger(AdminApplicationsService.name);

  constructor(
    @InjectRepository(Condidature)
    private applicationRepository: Repository<Condidature>,
  ) {}

  async findAll(page: number = 1, limit: number = 10, status?: string, search?: string) {
    const where: any = {};
    
    if (status && status !== 'all') {
      where.statut = status;
    }

    const [applications, total] = await this.applicationRepository.findAndCount({
      where,
      relations: ['candidat', 'offreemploi', 'offreemploi.entreprise'],
      order: { dateCandidature: 'DESC' },
      skip: (page - 1) * limit,
      take: limit,
    });

    return {
      applications: applications.map(app => ({
        id: app.id,
        dateCandidature: app.dateCandidature,
        statut: app.statut,
        scoreCompatibilite: app.scoreCompatibilite,
        candidat: app.candidat ? {
          id: app.candidat.id,
          nom: app.candidat.nom,
          prenom: app.candidat.prenom,
          email: app.candidat.email,
        } : null,
        offreEmploi: app.offreemploi ? {
          id: app.offreemploi.id,
          titre: app.offreemploi.titre,
          ville: app.offreemploi.ville,
          entreprise: app.offreemploi.entreprise ? {
            nomEntreprise: app.offreemploi.entreprise.nomEntreprise,
          } : null,
        } : null,
      })),
      total,
      page,
      totalPages: Math.ceil(total / limit),
      limit,
    };
  }

  async findOne(id: number) {
    const application = await this.applicationRepository.findOne({
      where: { id },
      relations: ['candidat', 'offreemploi', 'offreemploi.entreprise'],
    });
    
    if (!application) {
      throw new NotFoundException(`Application with ID ${id} not found`);
    }

    return application;
  }

  async updateStatus(id: number, status: string) {
    const application = await this.applicationRepository.findOne({ where: { id } });
    
    if (!application) {
      throw new NotFoundException(`Application with ID ${id} not found`);
    }

    application.statut = status;
    await this.applicationRepository.save(application);

    this.logger.log(`Application ${id} status updated to ${status}`);

    return {
      success: true,
      message: 'Application status updated successfully',
      applicationId: id,
      status,
    };
  }

  async delete(id: number) {
    const application = await this.applicationRepository.findOne({ where: { id } });
    
    if (!application) {
      throw new NotFoundException(`Application with ID ${id} not found`);
    }

    await this.applicationRepository.delete(id);

    this.logger.log(`Application ${id} deleted by admin`);

    return {
      success: true,
      message: 'Application deleted successfully',
      applicationId: id,
    };
  }

  async getStatistics() {
    const totalApplications = await this.applicationRepository.count();
    const pendingApplications = await this.applicationRepository.count({ where: { statut: 'pending' } });
    const acceptedApplications = await this.applicationRepository.count({ where: { statut: 'accepted' } });
    const rejectedApplications = await this.applicationRepository.count({ where: { statut: 'rejected' } });
    
    // Calculate average compatibility score
    const avgScoreResult = await this.applicationRepository
      .createQueryBuilder('app')
      .select('AVG(app.scoreCompatibilite)', 'avg')
      .getRawOne();
    
    const avgScore = avgScoreResult?.avg ? Math.round(avgScoreResult.avg) : 0;

    return {
      totalApplications,
      pending: pendingApplications,
      accepted: acceptedApplications,
      rejected: rejectedApplications,
      avgMatchScore: avgScore,
    };
  }
}