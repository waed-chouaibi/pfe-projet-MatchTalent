// backend/src/admin/statistics/statistics.service.ts - COMPLETE CORRECTED VERSION

import { Injectable, Logger } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository, MoreThan } from 'typeorm';
import { Utilisateur } from '../../utilisateur/entities/utilisateur.entity';
import { Entreprise } from '../../entreprise/entities/entreprise.entity';
import { Offreemploi } from '../../offreemploi/entities/offreemploi.entity';
import { Condidature } from '../../condidature/entities/condidature.entity';

@Injectable()
export class StatisticsService {
  private readonly logger = new Logger(StatisticsService.name);

  constructor(
    @InjectRepository(Utilisateur)
    private userRepository: Repository<Utilisateur>,
    @InjectRepository(Entreprise)
    private companyRepository: Repository<Entreprise>,
    @InjectRepository(Offreemploi)
    private jobRepository: Repository<Offreemploi>,
    @InjectRepository(Condidature)
    private applicationRepository: Repository<Condidature>,
  ) {}

  async getOverview() {
    try {
      this.logger.log('Fetching overview statistics');

      const totalUsers = await this.userRepository.count();
      const totalCompanies = await this.companyRepository.count();
      const totalJobs = await this.jobRepository.count();
      const totalApplications = await this.applicationRepository.count();

      // Get user role distribution
      const usersByRole = await this.userRepository
        .createQueryBuilder('user')
        .select('user.role', 'role')
        .addSelect('COUNT(*)', 'count')
        .groupBy('user.role')
        .getRawMany();

      // Get trends (last 30 days)
      const thirtyDaysAgo = new Date();
      thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);
      thirtyDaysAgo.setHours(0, 0, 0, 0);

      const newUsersLast30Days = await this.userRepository.count({
        where: { dateInscription: MoreThan(thirtyDaysAgo) }
      });

      const newJobsLast30Days = await this.jobRepository.count({
        where: { created_at: MoreThan(thirtyDaysAgo) }
      });

      const newApplicationsLast30Days = await this.applicationRepository.count({
        where: { dateCandidature: MoreThan(thirtyDaysAgo) }
      });

      // Convert counts to numbers
      const usersByRoleWithNumbers = usersByRole.map(item => ({
        role: item.role,
        count: Number(item.count)
      }));

      return {
        totalUsers: Number(totalUsers),
        totalCompanies: Number(totalCompanies),
        totalJobs: Number(totalJobs),
        totalApplications: Number(totalApplications),
        usersByRole: usersByRoleWithNumbers,
        trends: {
          newUsersLast30Days: Number(newUsersLast30Days),
          newJobsLast30Days: Number(newJobsLast30Days),
          newApplicationsLast30Days: Number(newApplicationsLast30Days),
        },
        timestamp: new Date(),
      };
    } catch (error: any) {
      this.logger.error(`Error fetching overview statistics: ${error.message}`);
      return {
        totalUsers: 0,
        totalCompanies: 0,
        totalJobs: 0,
        totalApplications: 0,
        usersByRole: [],
        trends: {
          newUsersLast30Days: 0,
          newJobsLast30Days: 0,
          newApplicationsLast30Days: 0,
        },
        timestamp: new Date(),
      };
    }
  }

  async getUserStats() {
    try {
      this.logger.log('Fetching user statistics');
      
      const totalUsers = await this.userRepository.count();
      
      const usersByRole = await this.userRepository
        .createQueryBuilder('user')
        .select('user.role', 'role')
        .addSelect('COUNT(*)', 'count')
        .groupBy('user.role')
        .getRawMany();

      // Convert count to number
      const usersByRoleWithNumbers = usersByRole.map(item => ({
        role: item.role,
        count: Number(item.count)
      }));

      const candidates = usersByRoleWithNumbers.find(r => r.role === 'candidat')?.count || 0;
      const companies = usersByRoleWithNumbers.find(r => r.role === 'entreprise')?.count || 0;
      const admins = usersByRoleWithNumbers.find(r => r.role === 'administrateur')?.count || 0;

      return {
        totalUsers: Number(totalUsers),
        usersByRole: usersByRoleWithNumbers,
        candidates: Number(candidates),
        companies: Number(companies),
        admins: Number(admins),
      };
    } catch (error: any) {
      this.logger.error(`Error fetching user stats: ${error.message}`);
      return {
        totalUsers: 0,
        usersByRole: [],
        candidates: 0,
        companies: 0,
        admins: 0,
      };
    }
  }

  async getJobStats() {
    try {
      this.logger.log('Fetching job statistics');
      
      const totalJobs = await this.jobRepository.count();
      
      // Jobs by contract type
      const jobsByContractType = await this.jobRepository
        .createQueryBuilder('job')
        .select('job.typeContrat', 'contractType')
        .addSelect('COUNT(*)', 'count')
        .groupBy('job.typeContrat')
        .getRawMany();

      // Jobs by city
      const jobsByCity = await this.jobRepository
        .createQueryBuilder('job')
        .select('job.ville', 'city')
        .addSelect('COUNT(*)', 'count')
        .where('job.ville IS NOT NULL')
        .groupBy('job.ville')
        .orderBy('count', 'DESC')
        .limit(10)
        .getRawMany();

      // Jobs by industry - FIXED: Join with Entreprise
      let jobsByIndustry: any[] = [];
      try {
        jobsByIndustry = await this.companyRepository
          .createQueryBuilder('company')
          .leftJoin('company.offreemploi', 'job')
          .select('company.secteurActivite', 'industry')
          .addSelect('COUNT(job.id)', 'count')
          .where('company.secteurActivite IS NOT NULL')
          .groupBy('company.secteurActivite')
          .orderBy('count', 'DESC')
          .getRawMany();
      } catch (err: any) {
        this.logger.warn(`Could not fetch jobs by industry: ${err.message}`);
        jobsByIndustry = [];
      }

      // Jobs by status (since no status field, all are active)
      const jobsByStatus = [
        { status: 'active', count: Number(totalJobs) },
        { status: 'pending', count: 0 },
        { status: 'closed', count: 0 }
      ];

      // Convert counts to numbers
      const jobsByContractTypeWithNumbers = jobsByContractType.map(item => ({
        contractType: item.contractType,
        count: Number(item.count)
      }));

      const jobsByCityWithNumbers = jobsByCity.map(item => ({
        city: item.city,
        count: Number(item.count)
      }));

      const jobsByIndustryWithNumbers = jobsByIndustry.map(item => ({
        industry: item.industry,
        count: Number(item.count)
      }));

      return {
        totalJobs: Number(totalJobs),
        jobsByContractType: jobsByContractTypeWithNumbers,
        jobsByCity: jobsByCityWithNumbers,
        jobsByIndustry: jobsByIndustryWithNumbers,
        jobsByStatus: jobsByStatus,
      };
    } catch (error: any) {
      this.logger.error(`Error fetching job stats: ${error.message}`);
      return {
        totalJobs: 0,
        jobsByContractType: [],
        jobsByCity: [],
        jobsByIndustry: [],
        jobsByStatus: [{ status: 'active', count: 0 }],
      };
    }
  }

  async getApplicationStats() {
    try {
      this.logger.log('Fetching application statistics');
      
      const totalApplications = await this.applicationRepository.count();
      
      const applicationsByStatus = await this.applicationRepository
        .createQueryBuilder('app')
        .select('app.statut', 'status')
        .addSelect('COUNT(*)', 'count')
        .groupBy('app.statut')
        .getRawMany();

      // Convert count to number
      const applicationsByStatusWithNumbers = applicationsByStatus.map(item => ({
        status: item.status,
        count: Number(item.count)
      }));

      const pending = applicationsByStatusWithNumbers.find(s => s.status === 'pending')?.count || 0;
      const accepted = applicationsByStatusWithNumbers.find(s => s.status === 'accepted')?.count || 0;
      const rejected = applicationsByStatusWithNumbers.find(s => s.status === 'rejected')?.count || 0;

      // Calculate average compatibility score
      const avgScoreResult = await this.applicationRepository
        .createQueryBuilder('app')
        .select('AVG(app.scoreCompatibilite)', 'avg')
        .getRawOne();

      const avgScore = avgScoreResult?.avg ? Math.round(Number(avgScoreResult.avg)) : 0;

      return {
        totalApplications: Number(totalApplications),
        pending: Number(pending),
        accepted: Number(accepted),
        rejected: Number(rejected),
        avgMatchScore: avgScore,
        applicationsByStatus: applicationsByStatusWithNumbers,
      };
    } catch (error: any) {
      this.logger.error(`Error fetching application stats: ${error.message}`);
      return {
        totalApplications: 0,
        pending: 0,
        accepted: 0,
        rejected: 0,
        avgMatchScore: 0,
        applicationsByStatus: [],
      };
    }
  }
}