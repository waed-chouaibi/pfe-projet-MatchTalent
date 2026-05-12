// src/company-analytics/company-analytics.controller.ts
import { Controller, Get, Post, Body, Patch, Param, Delete, Query, UseGuards, Req, Res, HttpStatus } from '@nestjs/common';
import { CompanyAnalyticsService } from './company-analytics.service';
import { CreateCompanyAnalyticDto } from './dto/create-company-analytic.dto';
import { UpdateCompanyAnalyticDto } from './dto/update-company-analytic.dto';
import { AccessTokenGuard } from '../common/guards/accessToken.guard';
import { Response, Request } from 'express';

interface CustomRequest extends Request {
  user: {
    id: number;
    sub: number;
    email: string;
    role?: string;
  };
}

@Controller('company-analytics')
@UseGuards(AccessTokenGuard)
export class CompanyAnalyticsController {
  constructor(private readonly analyticsService: CompanyAnalyticsService) {}

  @Post()
  async create(@Body() createDto: CreateCompanyAnalyticDto, @Res() response: Response) {
    try {
      const analytic = this.analyticsService.create(createDto);
      return response.status(HttpStatus.CREATED).json({
        success: true,
        data: analytic
      });
    } catch (error: any) {
      return response.status(HttpStatus.BAD_REQUEST).json({
        success: false,
        message: error.message
      });
    }
  }

  @Get()
  async findAll(@Res() response: Response) {
    try {
      const analytics = this.analyticsService.findAll();
      return response.status(HttpStatus.OK).json({
        success: true,
        data: analytics
      });
    } catch (error: any) {
      return response.status(HttpStatus.BAD_REQUEST).json({
        success: false,
        message: error.message
      });
    }
  }

  @Get('company/:companyId')
  async findByCompany(@Param('companyId') companyId: string, @Res() response: Response) {
    try {
      const analytics = this.analyticsService.findByCompany(+companyId);
      return response.status(HttpStatus.OK).json({
        success: true,
        data: analytics
      });
    } catch (error: any) {
      return response.status(HttpStatus.BAD_REQUEST).json({
        success: false,
        message: error.message
      });
    }
  }

  @Get('company/:companyId/stats')
  async getCompanyStats(@Param('companyId') companyId: string, @Res() response: Response) {
    try {
      const stats = this.analyticsService.getCompanyStats(+companyId);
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

  @Get('company/:companyId/chart')
  async getChartData(
    @Param('companyId') companyId: string,
    @Query('period') period: string,
    @Res() response: Response
  ) {
    try {
      const chartData = this.analyticsService.getChartData(+companyId, period || '30d');
      return response.status(HttpStatus.OK).json({
        success: true,
        data: chartData
      });
    } catch (error: any) {
      return response.status(HttpStatus.BAD_REQUEST).json({
        success: false,
        message: error.message
      });
    }
  }

  @Get(':id')
  async findOne(@Param('id') id: string, @Res() response: Response) {
    try {
      const analytic = this.analyticsService.findOne(+id);
      if (!analytic) {
        return response.status(HttpStatus.NOT_FOUND).json({
          success: false,
          message: 'Analytic not found'
        });
      }
      return response.status(HttpStatus.OK).json({
        success: true,
        data: analytic
      });
    } catch (error: any) {
      return response.status(HttpStatus.BAD_REQUEST).json({
        success: false,
        message: error.message
      });
    }
  }

  @Patch(':id')
  async update(@Param('id') id: string, @Body() updateDto: UpdateCompanyAnalyticDto, @Res() response: Response) {
    try {
      const analytic = this.analyticsService.update(+id, updateDto);
      if (!analytic) {
        return response.status(HttpStatus.NOT_FOUND).json({
          success: false,
          message: 'Analytic not found'
        });
      }
      return response.status(HttpStatus.OK).json({
        success: true,
        data: analytic
      });
    } catch (error: any) {
      return response.status(HttpStatus.BAD_REQUEST).json({
        success: false,
        message: error.message
      });
    }
  }

  @Delete(':id')
  async remove(@Param('id') id: string, @Res() response: Response) {
    try {
      const result = this.analyticsService.remove(+id);
      return response.status(HttpStatus.OK).json({
        success: true,
        message: result.message
      });
    } catch (error: any) {
      return response.status(HttpStatus.BAD_REQUEST).json({
        success: false,
        message: error.message
      });
    }
  }
}