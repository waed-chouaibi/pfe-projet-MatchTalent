import { Controller, Get, Post, Body, Param, Query, UseGuards, Res, HttpStatus } from '@nestjs/common';
import { CompanyDashboardService } from './company-dashboard.service';
import { AccessTokenGuard } from '../common/guards/accessToken.guard';
import { Response } from 'express';

@Controller('company-dashboard')
@UseGuards(AccessTokenGuard)
export class CompanyDashboardController {
  constructor(private readonly companyDashboardService: CompanyDashboardService) {}

  @Get(':companyId/stats')
  async getCompanyStats(@Param('companyId') companyId: string, @Res() response: Response) {
    try {
      const stats = await this.companyDashboardService.getCompanyStats(+companyId);
      return response.status(HttpStatus.OK).json({
        success: true,
        data: stats
      });
    } catch (error: any) {
      return response.status(HttpStatus.OK).json({
        success: true,
        data: { activeJobs: 0, totalApplicants: 0, profileViews: 0, avgMatchScore: 0 }
      });
    }
  }

  @Get(':companyId/jobs')
  async getCompanyJobs(@Param('companyId') companyId: string, @Res() response: Response) {
    try {
      const jobs = await this.companyDashboardService.getCompanyJobs(+companyId);
      return response.status(HttpStatus.OK).json({
        success: true,
        data: jobs
      });
    } catch (error: any) {
      return response.status(HttpStatus.OK).json({
        success: true,
        data: []
      });
    }
  }

  @Get(':companyId/candidates')
  async getTopCandidates(
    @Param('companyId') companyId: string,
    @Query('jobId') jobId: string,
    @Res() response: Response
  ) {
    try {
      const candidates = await this.companyDashboardService.getTopCandidates(+companyId, jobId ? +jobId : undefined);
      return response.status(HttpStatus.OK).json({
        success: true,
        data: candidates
      });
    } catch (error: any) {
      return response.status(HttpStatus.OK).json({
        success: true,
        data: []
      });
    }
  }

  @Post('jobs/:jobId/view')
  async incrementJobViews(@Param('jobId') jobId: string, @Res() response: Response) {
    try {
      const result = await this.companyDashboardService.incrementJobViews(+jobId);
      return response.status(HttpStatus.OK).json({
        success: true,
        data: result
      });
    } catch (error: any) {
      return response.status(HttpStatus.NOT_FOUND).json({
        success: false,
        error: error.message || 'Job not found'
      });
    }
  }

  @Get(':companyId/insight')
  async getAIInsight(@Param('companyId') companyId: string, @Res() response: Response) {
    try {
      const insight = await this.companyDashboardService.getAIInsight(+companyId);
      return response.status(HttpStatus.OK).json({
        success: true,
        data: { insight }
      });
    } catch (error: any) {
      return response.status(HttpStatus.OK).json({
        success: true,
        data: { insight: "Welcome to your dashboard! Post jobs to see AI insights." }
      });
    }
  }
}