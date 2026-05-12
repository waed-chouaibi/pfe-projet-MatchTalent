// src/entreprise/entreprise.controller.ts - COMPLETE CORRECTED VERSION
import {
  Controller, Get, Post, Body, Patch, Param, Delete,
  Res, HttpStatus, UseGuards, Query, Req
} from '@nestjs/common';
import { EntrepriseService } from './entreprise.service';
import { CreateEntrepriseDto } from './dto/create-entreprise.dto';
import { UpdateEntrepriseDto } from './dto/update-entreprise.dto';
import { SearchCompaniesDto } from './dto/search-companies.dto';
import { AccessTokenGuard } from '../common/guards/accessToken.guard';
import { RolesGuard } from '../common/guards/roles.guard';
import { Roles } from '../common/decorators/roles.decorator';
import { Public } from '../common/decorators/public.decorator';
import { Response, Request } from 'express';

interface CustomRequest extends Request {
  user: {
    id: number;
    sub: number;
    userId: number;
    email: string;
    role: string;
  };
}

// ✅ CRITICAL FIX: Change from 'entreprise' to 'entreprises' (plural)
@Controller('entreprises')
export class EntrepriseController {
  constructor(private readonly entrepriseService: EntrepriseService) {}

  // ==================== PUBLIC ENDPOINTS ====================

  @Public()
  @Post()
  async create(@Body() createDto: CreateEntrepriseDto, @Res() response: Response) {
    try {
      console.log('Creating company with email:', createDto.email);
      const newCompany = await this.entrepriseService.create(createDto);
      const { password, ...safe } = newCompany as any;

      return response.status(HttpStatus.CREATED).json({
        success: true,
        message: 'Company created successfully',
        data: this.transformToFrontendFormat(safe),
      });
    } catch (error: any) {
      return response.status(error.status || HttpStatus.BAD_REQUEST).json({
        success: false,
        message: error.message,
      });
    }
  }

  @Public()
  @Get()
  async findAll(@Query() searchDto: SearchCompaniesDto, @Res() response: Response) {
    try {
      console.log('📥 Received query params:', {
        page: searchDto.page,
        limit: searchDto.limit,
        sortBy: searchDto.sortBy,
        sortOrder: searchDto.sortOrder,
        industry: searchDto.industry,
        q: searchDto.q,
      });

      const { data, total } = await this.entrepriseService.findAll(searchDto);
      const transformedData = data.map(item => this.transformToFrontendFormat(item));
      const { page, limit } = searchDto;

      return response.status(HttpStatus.OK).json({
        success: true,
        message: 'Companies retrieved successfully',
        data: transformedData,
        pagination: {
          page,
          limit,
          totalItems: total,
          totalPages: Math.ceil(total / limit),
          hasNextPage: page < Math.ceil(total / limit),
          hasPreviousPage: page > 1,
        },
      });
    } catch (error: any) {
      console.error('Error in findAll:', error.message);
      return response.status(HttpStatus.INTERNAL_SERVER_ERROR).json({
        success: false,
        message: error.message,
      });
    }
  }

  @Public()
  @Get('search')
  async search(@Query('q') query: string, @Res() response: Response) {
    try {
      if (!query || query.trim().length < 2) {
        return response.status(HttpStatus.BAD_REQUEST).json({
          success: false,
          message: 'Search query must be at least 2 characters',
        });
      }

      const companies = await this.entrepriseService.searchByName(query);
      const transformedData = companies.map(item => this.transformToFrontendFormat(item));

      return response.status(HttpStatus.OK).json({
        success: true,
        data: transformedData,
        query,
      });
    } catch (error: any) {
      return response.status(HttpStatus.INTERNAL_SERVER_ERROR).json({
        success: false,
        message: error.message,
      });
    }
  }

  @Public()
  @Get('industry/:industry')
  async findByIndustry(@Param('industry') industry: string, @Res() response: Response) {
    try {
      const companies = await this.entrepriseService.findByIndustry(industry);
      const transformedData = companies.map(item => this.transformToFrontendFormat(item));

      return response.status(HttpStatus.OK).json({
        success: true,
        data: transformedData,
      });
    } catch (error: any) {
      return response.status(HttpStatus.INTERNAL_SERVER_ERROR).json({
        success: false,
        message: error.message,
      });
    }
  }

  @Public()
  @Get('industries')
  async getIndustries(@Res() response: Response) {
    try {
      const industries = await this.entrepriseService.getIndustries();

      return response.status(HttpStatus.OK).json({
        success: true,
        data: industries,
      });
    } catch (error: any) {
      // Return default industries as fallback
      return response.status(HttpStatus.OK).json({
        success: true,
        data: ['Technology', 'Finance', 'Healthcare', 'Education', 'Retail', 'Manufacturing', 'Consulting'],
      });
    }
  }

  @Public()
  @Get(':id')
  async findOne(@Param('id') id: string, @Res() response: Response) {
    const numericId = parseInt(id, 10);
    if (isNaN(numericId)) {
      return response.status(HttpStatus.BAD_REQUEST).json({
        success: false,
        message: 'Invalid ID format',
      });
    }

    try {
      const company = await this.entrepriseService.findOne(numericId);
      const { password, ...safe } = company as any;

      return response.status(HttpStatus.OK).json({
        success: true,
        data: this.transformToFrontendFormat(safe),
      });
    } catch (error: any) {
      return response.status(HttpStatus.NOT_FOUND).json({
        success: false,
        message: error.message,
      });
    }
  }

  // ==================== PROTECTED ENDPOINTS ====================

  @Get('profile/me')
  @UseGuards(AccessTokenGuard, RolesGuard)
  @Roles('company')
  async getMyProfile(@Req() req: CustomRequest, @Res() response: Response) {
    try {
      const userId = req.user?.id ?? req.user?.sub ?? req.user?.userId;
      const company = await this.entrepriseService.findOne(userId);
      const { password, ...safe } = company as any;

      return response.status(HttpStatus.OK).json({
        success: true,
        data: this.transformToFrontendFormat(safe),
      });
    } catch (error: any) {
      return response.status(HttpStatus.BAD_REQUEST).json({
        success: false,
        message: error.message,
      });
    }
  }

  @Get('jobs')
  @UseGuards(AccessTokenGuard, RolesGuard)
  @Roles('company')
  async getCompanyJobs(@Req() req: CustomRequest, @Res() response: Response) {
    try {
      const userId = req.user?.id ?? req.user?.sub ?? req.user?.userId;
      const jobs = await this.entrepriseService.getJobsByCompanyId(userId);

      return response.status(HttpStatus.OK).json({
        success: true,
        message: 'Jobs retrieved successfully',
        data: jobs,
      });
    } catch (error: any) {
      return response.status(HttpStatus.BAD_REQUEST).json({
        success: false,
        message: error.message,
      });
    }
  }

  @Patch(':id')
  @UseGuards(AccessTokenGuard, RolesGuard)
  @Roles('company')
  async update(
    @Param('id') id: string,
    @Body() updateDto: UpdateEntrepriseDto,
    @Res() response: Response,
  ) {
    const numericId = parseInt(id, 10);
    if (isNaN(numericId)) {
      return response.status(HttpStatus.BAD_REQUEST).json({
        success: false,
        message: 'Invalid ID format',
      });
    }

    try {
      const updated = await this.entrepriseService.update(numericId, updateDto);
      const { password, ...safe } = updated as any;

      return response.status(HttpStatus.OK).json({
        success: true,
        data: this.transformToFrontendFormat(safe),
      });
    } catch (error: any) {
      return response.status(HttpStatus.BAD_REQUEST).json({
        success: false,
        message: error.message,
      });
    }
  }

  @Delete(':id')
  @UseGuards(AccessTokenGuard, RolesGuard)
  @Roles('company')
  async remove(@Param('id') id: string, @Res() response: Response) {
    const numericId = parseInt(id, 10);
    if (isNaN(numericId)) {
      return response.status(HttpStatus.BAD_REQUEST).json({
        success: false,
        message: 'Invalid ID format',
      });
    }

    try {
      await this.entrepriseService.remove(numericId);
      return response.status(HttpStatus.OK).json({
        success: true,
        message: 'Company deleted successfully',
      });
    } catch (error: any) {
      return response.status(HttpStatus.BAD_REQUEST).json({
        success: false,
        message: error.message,
      });
    }
  }

  // ==================== HELPER METHODS ====================

  private transformToFrontendFormat(company: any): any {
    return {
      id: company.id,
      name: company.nomEntreprise,
      industry: company.secteurActivite,
      size: company.taille,
      location: company.ville,
      description: company.description,
      logo: company.logo,
      coverImage: company.coverImage,
      website: company.website,
      linkedin: company.linkedin,
      twitter: company.twitter,
      foundedYear: company.foundedYear,
      employeesCount: company.employeesCount,
      jobsCount: company.offreemploi?.length || 0,
      rating: company.rating || 4.5,
    };
  }
}