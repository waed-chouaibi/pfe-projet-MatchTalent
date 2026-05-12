import { Controller, Get, UseGuards, Request, Res, HttpStatus } from '@nestjs/common';
import { CandidatDashboardService } from './candidat-dashboard.service';
import { AccessTokenGuard } from '../common/guards/accessToken.guard';
import { Response } from 'express';

interface CustomRequest extends Request {
  user: {
    sub: number;
    username: string;
    role?: string;
  };
}

@Controller('candidat-dashboard')
@UseGuards(AccessTokenGuard)
export class CandidatDashboardController {
  constructor(private readonly candidatDashboardService: CandidatDashboardService) {}

  @Get('stats')
  async getStats(@Request() req: CustomRequest, @Res() response: Response) {
    try {
      const candidatId = req.user.sub;
      const stats = await this.candidatDashboardService.getCandidatStats(candidatId);
      return response.status(HttpStatus.OK).json({
        success: true,
        data: stats
      });
    } catch (error: any) {
      return response.status(HttpStatus.BAD_REQUEST).json({
        success: false,
        message: error.message
      });
    }
  }

  @Get('applications')
  async getApplications(@Request() req: CustomRequest, @Res() response: Response) {
    try {
      const candidatId = req.user.sub;
      const applications = await this.candidatDashboardService.getCandidatApplications(candidatId);
      return response.status(HttpStatus.OK).json({
        success: true,
        data: applications
      });
    } catch (error: any) {
      console.error('Error fetching applications:', error);
      return response.status(HttpStatus.INTERNAL_SERVER_ERROR).json({
        success: false,
        message: error.message || 'Failed to fetch applications',
        data: []
      });
    }
  }

  @Get('saved-jobs')
  async getSavedJobs(@Request() req: CustomRequest, @Res() response: Response) {
    try {
      const candidatId = req.user.sub;
      const savedJobs = await this.candidatDashboardService.getSavedJobs(candidatId);
      return response.status(HttpStatus.OK).json({
        success: true,
        data: savedJobs
      });
    } catch (error: any) {
      return response.status(HttpStatus.BAD_REQUEST).json({
        success: false,
        message: error.message
      });
    }
  }

  @Get('recommendations')
  async getRecommendations(@Request() req: CustomRequest, @Res() response: Response) {
    try {
      const candidatId = req.user.sub;
      const recommendations = await this.candidatDashboardService.getRecommendations(candidatId);
      return response.status(HttpStatus.OK).json({
        success: true,
        data: recommendations
      });
    } catch (error: any) {
      return response.status(HttpStatus.BAD_REQUEST).json({
        success: false,
        message: error.message
      });
    }
  }

  @Get('recently-viewed')
  async getRecentlyViewed(@Request() req: CustomRequest, @Res() response: Response) {
    try {
      const candidatId = req.user.sub;
      const recentlyViewed = await this.candidatDashboardService.getRecentlyViewed(candidatId);
      return response.status(HttpStatus.OK).json({
        success: true,
        data: recentlyViewed
      });
    } catch (error: any) {
      return response.status(HttpStatus.BAD_REQUEST).json({
        success: false,
        message: error.message
      });
    }
  }

  @Get('profile-completion')
  async getProfileCompletion(@Request() req: CustomRequest, @Res() response: Response) {
    try {
      const candidatId = req.user.sub;
      const profileCompletion = await this.candidatDashboardService.getProfileCompletion(candidatId);
      return response.status(HttpStatus.OK).json({
        success: true,
        data: profileCompletion
      });
    } catch (error: any) {
      return response.status(HttpStatus.BAD_REQUEST).json({
        success: false,
        message: error.message
      });
    }
  }

  @Get('insights')
  async getAIInsights(@Request() req: CustomRequest, @Res() response: Response) {
    try {
      const candidatId = req.user.sub;
      const insights = await this.candidatDashboardService.getAIInsights(candidatId);
      return response.status(HttpStatus.OK).json({
        success: true,
        data: insights
      });
    } catch (error: any) {
      return response.status(HttpStatus.BAD_REQUEST).json({
        success: false,
        message: error.message
      });
    }
  }
}