// src/company-analytics/company-analytics.service.ts - COMPLETE CORRECTED VERSION
import { Injectable, NotFoundException, Logger } from '@nestjs/common';
import { CreateCompanyAnalyticDto } from './dto/create-company-analytic.dto';
import { UpdateCompanyAnalyticDto } from './dto/update-company-analytic.dto';

export interface Analytic {
  id: number;
  companyId: number;
  metricType: string;
  value: number;
  period?: string;
  recordedAt: Date;
}

export interface ChartDataPoint {
  period: string;
  jobs: number;
  applicants: number;
  views: number;
  matchScore: number;
}

@Injectable()
export class CompanyAnalyticsService {
  private readonly logger = new Logger(CompanyAnalyticsService.name);
  private analytics: Analytic[] = [];
  private nextId = 1;

  constructor() {
    this.initSampleData();
  }

  private initSampleData() {
    const sampleData = [
      { companyId: 15, metricType: 'job_posted', value: 1, period: '2024-04-01' },
      { companyId: 15, metricType: 'job_posted', value: 2, period: '2024-04-15' },
      { companyId: 15, metricType: 'applicant', value: 15, period: '2024-04-01' },
      { companyId: 15, metricType: 'applicant', value: 25, period: '2024-04-15' },
      { companyId: 15, metricType: 'view', value: 120, period: '2024-04-01' },
      { companyId: 15, metricType: 'view', value: 180, period: '2024-04-15' },
      { companyId: 15, metricType: 'match_score', value: 72, period: '2024-04-01' },
      { companyId: 15, metricType: 'match_score', value: 78, period: '2024-04-15' },
    ];

    sampleData.forEach(data => {
      this.create({
        companyId: data.companyId,
        metricType: data.metricType,
        value: data.value,
        period: data.period
      });
    });
  }

  create(createCompanyAnalyticDto: CreateCompanyAnalyticDto): Analytic {
    const analytic: Analytic = {
      id: this.nextId++,
      ...createCompanyAnalyticDto,
      recordedAt: new Date(),
    };
    this.analytics.push(analytic);
    this.logger.log(`Created analytic: ${analytic.metricType} = ${analytic.value}`);
    return analytic;
  }

  findAll(): Analytic[] {
    return this.analytics;
  }

  findByCompany(companyId: number): Analytic[] {
    return this.analytics.filter(a => a.companyId === companyId);
  }

  findOne(id: number): Analytic | undefined {
    return this.analytics.find(a => a.id === id);
  }

  update(id: number, updateCompanyAnalyticDto: UpdateCompanyAnalyticDto): Analytic | null {
    const index = this.analytics.findIndex(a => a.id === id);
    if (index !== -1) {
      this.analytics[index] = { ...this.analytics[index], ...updateCompanyAnalyticDto };
      return this.analytics[index];
    }
    return null;
  }

  remove(id: number): { message: string } {
    const index = this.analytics.findIndex(a => a.id === id);
    if (index !== -1) {
      this.analytics.splice(index, 1);
      return { message: `Analytic ${id} removed` };
    }
    return { message: `Analytic ${id} not found` };
  }

  getCompanyStats(companyId: number) {
    const companyAnalytics = this.analytics.filter(a => a.companyId === companyId);
    
    const currentJobs = companyAnalytics.filter(a => a.metricType === 'job_posted').reduce((sum, a) => sum + a.value, 0);
    const currentApplicants = companyAnalytics.filter(a => a.metricType === 'applicant').reduce((sum, a) => sum + a.value, 0);
    const currentViews = companyAnalytics.filter(a => a.metricType === 'view').reduce((sum, a) => sum + a.value, 0);
    const avgMatchScore = companyAnalytics.filter(a => a.metricType === 'match_score').reduce((sum, a) => sum + a.value, 0) / 
                          (companyAnalytics.filter(a => a.metricType === 'match_score').length || 1);

    return {
      totalJobs: currentJobs,
      totalApplicants: currentApplicants,
      totalViews: currentViews,
      averageMatchRate: Math.round(avgMatchScore),
      growthRates: {
        jobs: this.calculateGrowthRate(companyId, 'job_posted'),
        applicants: this.calculateGrowthRate(companyId, 'applicant'),
        views: this.calculateGrowthRate(companyId, 'view'),
        matchRate: 5
      }
    };
  }

  getChartData(companyId: number, period: string = '30d'): ChartDataPoint[] {
    const companyAnalytics = this.analytics.filter(a => a.companyId === companyId);
    
    // Get periods as string array
    const periods: string[] = this.getPeriods(period);
    const chartData: ChartDataPoint[] = [];
    
    for (const periodDate of periods) {
      const periodAnalytics = companyAnalytics.filter(a => a.period === periodDate);
      chartData.push({
        period: periodDate,
        jobs: periodAnalytics.filter(a => a.metricType === 'job_posted').reduce((sum, a) => sum + a.value, 0),
        applicants: periodAnalytics.filter(a => a.metricType === 'applicant').reduce((sum, a) => sum + a.value, 0),
        views: periodAnalytics.filter(a => a.metricType === 'view').reduce((sum, a) => sum + a.value, 0),
        matchScore: Math.round(periodAnalytics.filter(a => a.metricType === 'match_score').reduce((sum, a) => sum + a.value, 0) / 
                              (periodAnalytics.filter(a => a.metricType === 'match_score').length || 1))
      });
    }

    return chartData;
  }

  private calculateGrowthRate(companyId: number, metricType: string): number {
    const companyAnalytics = this.analytics
      .filter(a => a.companyId === companyId && a.metricType === metricType)
      .sort((a, b) => new Date(a.period || '').getTime() - new Date(b.period || '').getTime());
    
    if (companyAnalytics.length < 2) return 0;
    
    const total = companyAnalytics.reduce((sum, a) => sum + a.value, 0);
    const average = total / companyAnalytics.length;
    
    const recent = companyAnalytics.slice(-2);
    const recentAvg = recent.reduce((sum, a) => sum + a.value, 0) / recent.length;
    
    const growth = ((recentAvg - average) / average) * 100;
    return Math.round(growth);
  }

  private getPeriods(period: string): string[] {
    const periods: string[] = [];
    const now = new Date();
    
    switch(period) {
      case '7d':
        for (let i = 6; i >= 0; i--) {
          const date = new Date(now);
          date.setDate(date.getDate() - i);
          periods.push(date.toISOString().split('T')[0]);
        }
        break;
      case '30d':
        for (let i = 29; i >= 0; i--) {
          const date = new Date(now);
          date.setDate(date.getDate() - i);
          periods.push(date.toISOString().split('T')[0]);
        }
        break;
      case '90d':
        for (let i = 8; i >= 0; i--) {
          const date = new Date(now);
          date.setMonth(date.getMonth() - i);
          periods.push(date.toISOString().split('T')[0].slice(0, 7));
        }
        break;
      case '12m':
        for (let i = 11; i >= 0; i--) {
          const date = new Date(now);
          date.setMonth(date.getMonth() - i);
          periods.push(date.toISOString().split('T')[0].slice(0, 7));
        }
        break;
      default:
        for (let i = 29; i >= 0; i--) {
          const date = new Date(now);
          date.setDate(date.getDate() - i);
          periods.push(date.toISOString().split('T')[0]);
        }
    }
    
    return periods;
  }
}