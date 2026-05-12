// src/company-jobs/company-jobs.controller.ts - COMPLETE CORRECTED VERSION

import { Controller, Get, Post, Body, Patch, Param, Delete, Query, UseGuards, Req, Res, HttpStatus } from '@nestjs/common';
import { CompanyJobsService } from './company-jobs.service';
import { CreateCompanyJobDto } from './dto/create-company-job.dto';
import { UpdateCompanyJobDto } from './dto/update-company-job.dto';
import { AccessTokenGuard } from '../common/guards/accessToken.guard';
import { Public } from '../common/decorators/public.decorator';
import { Response } from 'express';

interface RequestWithUser extends Request {
  user: {
    id: number;
    email: string;
    role: string;
  };
}

@Controller('company-jobs')
export class CompanyJobsController {
  constructor(private readonly companyJobsService: CompanyJobsService) {}

  // ✅ PUBLIC - No authentication required
  @Public()
  @Get()
  async findAll(
    @Res() response: Response,
    @Query('page') page?: string,
    @Query('limit') limit?: string,
    @Query('search') search?: string,
    @Query('location') location?: string,
    @Query('typeContrat') typeContrat?: string,
  ) {
    try {
      const result = await this.companyJobsService.findAllWithFilters({
        page: page ? parseInt(page) : 1,
        limit: limit ? parseInt(limit) : 10,
        search,
        location,
        typeContrat,
      });
      
      return response.status(HttpStatus.OK).json({
        success: true,
        data: result.data,
        total: result.total,
        page: result.page,
        limit: result.limit,
        totalPages: result.totalPages,
      });
    } catch (error: any) {
      console.error('Error fetching jobs:', error.message);
      return response.status(HttpStatus.INTERNAL_SERVER_ERROR).json({
        success: false,
        message: error.message,
      });
    }
  }

  // ✅ PUBLIC - No authentication required for viewing single job
  @Public()
  @Get(':id')
  async findOne(
    @Param('id') id: string,
    @Res() response: Response,
  ) {
    try {
      const job = await this.companyJobsService.findOne(parseInt(id));
      return response.status(HttpStatus.OK).json({
        success: true,
        data: job,
      });
    } catch (error: any) {
      return response.status(HttpStatus.NOT_FOUND).json({
        success: false,
        message: error.message,
      });
    }
  }

  // 🔒 PROTECTED - Requires authentication for creating jobs
  @UseGuards(AccessTokenGuard)
  @Post()
  async create(
    @Body() createCompanyJobDto: CreateCompanyJobDto,
    @Req() req: RequestWithUser,
    @Res() response: Response,
  ) {
    try {
      const userId = req.user?.id;
      console.log('📝 Create job request for user ID:', userId);
      
      if (!userId) {
        return response.status(HttpStatus.UNAUTHORIZED).json({
          success: false,
          message: 'User not authenticated',
        });
      }
      
      const job = await this.companyJobsService.create(createCompanyJobDto, userId);
      
      return response.status(HttpStatus.CREATED).json({
        success: true,
        message: 'Job created successfully',
        data: job,
      });
    } catch (error: any) {
      console.error('Error creating job:', error.message);
      return response.status(HttpStatus.BAD_REQUEST).json({
        success: false,
        message: error.message,
      });
    }
  }

  // 🔒 PROTECTED - Requires authentication for updating jobs
  @UseGuards(AccessTokenGuard)
  @Patch(':id')
  async update(
    @Param('id') id: string,
    @Body() updateCompanyJobDto: UpdateCompanyJobDto,
    @Req() req: RequestWithUser,
    @Res() response: Response,
  ) {
    try {
      const userId = req.user?.id;
      const job = await this.companyJobsService.update(parseInt(id), updateCompanyJobDto, userId);
      
      return response.status(HttpStatus.OK).json({
        success: true,
        message: 'Job updated successfully',
        data: job,
      });
    } catch (error: any) {
      return response.status(HttpStatus.BAD_REQUEST).json({
        success: false,
        message: error.message,
      });
    }
  }

  // 🔒 PROTECTED - Requires authentication for deleting jobs
  @UseGuards(AccessTokenGuard)
  @Delete(':id')
  async remove(
    @Param('id') id: string,
    @Req() req: RequestWithUser,
    @Res() response: Response,
  ) {
    try {
      const userId = req.user?.id;
      const result = await this.companyJobsService.remove(parseInt(id), userId);
      
      return response.status(HttpStatus.OK).json({
        success: true,
        message: result.message,
        id: result.id,
      });
    } catch (error: any) {
      return response.status(HttpStatus.BAD_REQUEST).json({
        success: false,
        message: error.message,
      });
    }
  }

  // 🔒 PROTECTED - Get jobs for the authenticated company
  @UseGuards(AccessTokenGuard)
  @Get('company/my-jobs')
  async getMyJobs(
    @Req() req: RequestWithUser,
    @Res() response: Response,
  ) {
    try {
      const userId = req.user?.id;
      const jobs = await this.companyJobsService.findByCompanyId(userId);
      
      return response.status(HttpStatus.OK).json({
        success: true,
        data: jobs,
        count: jobs.length,
      });
    } catch (error: any) {
      return response.status(HttpStatus.BAD_REQUEST).json({
        success: false,
        message: error.message,
      });
    }
  }

  // 🔒 PROTECTED - Diagnostic endpoint (admin only maybe)
  @UseGuards(AccessTokenGuard)
  @Get('diagnostic/check')
  async diagnostic(@Res() response: Response) {
    try {
      const result = await this.companyJobsService.diagnosticCheck();
      return response.status(HttpStatus.OK).json({
        success: true,
        data: result,
      });
    } catch (error: any) {
      return response.status(HttpStatus.INTERNAL_SERVER_ERROR).json({
        success: false,
        message: error.message,
      });
    }
  }
}