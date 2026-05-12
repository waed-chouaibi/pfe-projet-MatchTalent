// backend/src/admin/dashboard/dashboard.service.ts - COMPLETE CORRECTED VERSION

import { Injectable, Logger } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository, Between, MoreThan } from 'typeorm';
import { Utilisateur } from '../../utilisateur/entities/utilisateur.entity';
import { Entreprise } from '../../entreprise/entities/entreprise.entity';
import { Offreemploi } from '../../offreemploi/entities/offreemploi.entity';
import { Condidature } from '../../condidature/entities/condidature.entity';

export interface UserGrowthData {
  period: string;
  count: number;
}

@Injectable()
export class DashboardService {
  private readonly logger = new Logger(DashboardService.name);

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

  async getDashboardStats() {
    this.logger.log('Fetching dashboard statistics');

    const [
      totalUsers,
      totalCompanies,
      totalJobs,
      totalApplications,
      recentUsers,
      recentCompanies,
      recentJobs,
    ] = await Promise.all([
      this.userRepository.count(),
      this.companyRepository.count(),
      this.jobRepository.count(),
      this.applicationRepository.count(),
      this.userRepository.find({
        order: { dateInscription: 'DESC' },
        take: 5,
      }),
      this.companyRepository.find({
        relations: ['offreemploi'],
        order: { createdAt: 'DESC' },
        take: 5,
      }),
      this.jobRepository.find({
        relations: ['entreprise'],
        order: { created_at: 'DESC' },
        take: 5,
      }),
    ]);

    let activeJobs = totalJobs;

    const lastMonth = new Date();
    lastMonth.setMonth(lastMonth.getMonth() - 1);

    const newUsersLastMonth = await this.userRepository.count({
      where: { dateInscription: MoreThan(lastMonth) }
    });

    const userGrowth = totalUsers > 0 ? (newUsersLastMonth / totalUsers) * 100 : 0;

    return {
      overview: {
        totalUsers,
        totalCompanies,
        totalJobs,
        totalApplications,
        activeJobs,
      },
      growth: {
        userGrowth: Math.round(userGrowth),
        userGrowthPercentage: `${userGrowth > 0 ? '+' : ''}${Math.round(userGrowth)}%`,
      },
      recentActivity: {
        users: recentUsers.map(u => ({
          id: u.id,
          email: u.email,
          nom: u.nom,
          prenom: u.prenom,
          role: u.role,
          createdAt: u.dateInscription,
        })),
        companies: recentCompanies.map(c => ({
          id: c.id,
          name: c.nomEntreprise,
          email: c.email,
          industry: c.secteurActivite,
          city: c.ville,
          jobCount: c.offreemploi?.length || 0,
          createdAt: c.createdAt,
        })),
        jobs: recentJobs.map(j => ({
          id: j.id,
          title: j.titre,
          company: j.entreprise?.nomEntreprise,
          createdAt: j.created_at,
        })),
      },
      timestamp: new Date(),
    };
  }

  async getUserGrowthStats(period: 'day' | 'week' | 'month' | 'year' = 'month'): Promise<UserGrowthData[]> {
    this.logger.log(`Getting user growth stats for period: ${period}`);
    
    const results: UserGrowthData[] = [];
    const now = new Date();
    
    switch (period) {
      case 'day':
        // Last 7 days
        for (let i = 6; i >= 0; i--) {
          const date = new Date();
          date.setDate(date.getDate() - i);
          date.setHours(0, 0, 0, 0);
          
          const nextDay = new Date(date);
          nextDay.setDate(nextDay.getDate() + 1);
          
          const count = await this.userRepository.count({
            where: {
              dateInscription: Between(date, nextDay)
            }
          });
          
          results.push({
            period: date.toLocaleDateString('en-US', { weekday: 'short' }),
            count,
          });
        }
        break;
        
      case 'week':
        // Last 6 weeks
        for (let i = 5; i >= 0; i--) {
          const weekEnd = new Date();
          weekEnd.setDate(weekEnd.getDate() - (i * 7));
          weekEnd.setHours(23, 59, 59, 999);
          
          const weekStart = new Date(weekEnd);
          weekStart.setDate(weekStart.getDate() - 6);
          weekStart.setHours(0, 0, 0, 0);
          
          const count = await this.userRepository.count({
            where: {
              dateInscription: Between(weekStart, weekEnd)
            }
          });
          
          results.push({
            period: `Week ${6 - i}`,
            count,
          });
        }
        break;
        
      case 'month':
        // Last 12 months
        for (let i = 11; i >= 0; i--) {
          const monthStart = new Date();
          monthStart.setMonth(monthStart.getMonth() - i);
          monthStart.setDate(1);
          monthStart.setHours(0, 0, 0, 0);
          
          const monthEnd = new Date(monthStart);
          monthEnd.setMonth(monthEnd.getMonth() + 1);
          monthEnd.setDate(0);
          monthEnd.setHours(23, 59, 59, 999);
          
          const count = await this.userRepository.count({
            where: {
              dateInscription: Between(monthStart, monthEnd)
            }
          });
          
          results.push({
            period: monthStart.toLocaleDateString('en-US', { month: 'short', year: 'numeric' }),
            count,
          });
        }
        break;
        
      case 'year':
        // Last 5 years
        const currentYear = now.getFullYear();
        for (let i = 4; i >= 0; i--) {
          const year = currentYear - i;
          const yearStart = new Date(year, 0, 1);
          const yearEnd = new Date(year, 11, 31, 23, 59, 59, 999);
          
          const count = await this.userRepository.count({
            where: {
              dateInscription: Between(yearStart, yearEnd)
            }
          });
          
          results.push({
            period: year.toString(),
            count,
          });
        }
        break;
    }
    
    this.logger.log(`Returning ${results.length} data points for period: ${period}`);
    return results;
  }
}