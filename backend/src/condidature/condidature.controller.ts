// src/condidature/condidature.controller.ts - COMPLETE CORRECTED VERSION
import { Controller, Get, Post, Body, Patch, Param, Delete, HttpStatus, Res, UseGuards, Req } from '@nestjs/common';
import { CondidatureService } from './condidature.service';
import { CreateCondidatureDto } from './dto/create-condidature.dto';
import { UpdateCondidatureDto } from './dto/update-condidature.dto';
import { AccessTokenGuard } from '../common/guards/accessToken.guard';
import { Response, Request } from 'express';

interface CustomRequest extends Request {
  user: {
    sub: number;
    username: string;
    role?: string;
    id?: number;
    userId?: number;
  };
}

@Controller('condidature')
export class CondidatureController {
  constructor(private readonly condidatureService: CondidatureService) {}

  @Post()
  async create(@Body() createCondidatureDto: CreateCondidatureDto, @Res() response: Response) {
    try {
      const newCondidature = await this.condidatureService.create(createCondidatureDto);
      return response.status(HttpStatus.CREATED).json({
        success: true,
        message: "Application submitted successfully",
        data: newCondidature
      });
    } catch (error: any) {
      return response.status(HttpStatus.BAD_REQUEST).json({
        success: false,
        statusCode: 400,
        message: "Error creating application: " + error.message
      });
    }
  }

  @UseGuards(AccessTokenGuard)
  @Get()
  async findAll(@Res() response: Response) {
    try {
      const condidature = await this.condidatureService.findAll();
      return response.status(HttpStatus.OK).json({
        success: true,
        message: "All applications retrieved successfully",
        data: condidature
      });
    } catch (error: any) {
      return response.status(HttpStatus.BAD_REQUEST).json({
        success: false,
        statusCode: 400,
        message: "Error: data not found - " + error.message
      });
    }
  }

  // ✅ ADD THIS ENDPOINT - Get applications by current candidate
  @UseGuards(AccessTokenGuard)
  @Get('candidat')
  async getByCurrentCandidate(@Req() req: CustomRequest, @Res() response: Response) {
    try {
      const candidatId = req.user.sub;
      const applications = await this.condidatureService.findByCandidate(candidatId);
      
      return response.status(HttpStatus.OK).json({
        success: true,
        message: "Applications retrieved successfully",
        data: applications
      });
    } catch (error: any) {
      return response.status(HttpStatus.BAD_REQUEST).json({
        success: false,
        message: error.message
      });
    }
  }

  // ✅ ADD THIS ENDPOINT - Get applications by candidate ID
  @UseGuards(AccessTokenGuard)
  @Get('candidat/:candidatId')
  async getByCandidateId(@Param('candidatId') candidatId: string, @Res() response: Response) {
    try {
      const applications = await this.condidatureService.findByCandidate(+candidatId);
      return response.status(HttpStatus.OK).json({
        success: true,
        message: "Applications retrieved successfully",
        data: applications
      });
    } catch (error: any) {
      return response.status(HttpStatus.BAD_REQUEST).json({
        success: false,
        message: error.message
      });
    }
  }

  // ✅ ADD THIS ENDPOINT - Get applications by job offer
  @UseGuards(AccessTokenGuard)
  @Get('offre/:offreId')
  async getByJobOffer(@Param('offreId') offreId: string, @Res() response: Response) {
    try {
      const applications = await this.condidatureService.findByJobOffer(+offreId);
      return response.status(HttpStatus.OK).json({
        success: true,
        message: "Applications retrieved successfully",
        data: applications
      });
    } catch (error: any) {
      return response.status(HttpStatus.BAD_REQUEST).json({
        success: false,
        message: error.message
      });
    }
  }

  // ✅ ADD THIS ENDPOINT - Check if user already applied
  @UseGuards(AccessTokenGuard)
  @Get('check/:offreId')
  async checkApplication(
    @Param('offreId') offreId: string,
    @Req() req: CustomRequest,
    @Res() response: Response
  ) {
    try {
      const candidatId = req.user.sub;
      const application = await this.condidatureService.findByJobAndCandidate(+offreId, candidatId);
      
      return response.status(HttpStatus.OK).json({
        success: true,
        hasApplied: !!application,
        data: application
      });
    } catch (error: any) {
      return response.status(HttpStatus.OK).json({
        success: true,
        hasApplied: false,
        data: null
      });
    }
  }

  @UseGuards(AccessTokenGuard)
  @Get(':id')
  async findOne(@Param('id') id: string, @Res() response: Response) {
    try {
      const condidature = await this.condidatureService.findOne(+id);
      return response.status(HttpStatus.OK).json({
        success: true,
        message: "Application retrieved successfully",
        data: condidature
      });
    } catch (error: any) {
      return response.status(HttpStatus.BAD_REQUEST).json({
        success: false,
        statusCode: 400,
        message: "Error: application not found - " + error.message
      });
    }
  }

  @UseGuards(AccessTokenGuard)
  @Patch(':id')
  async update(@Param('id') id: string, @Body() updateCondidatureDto: UpdateCondidatureDto, @Res() response: Response) {
    try {
      const condidature = await this.condidatureService.update(+id, updateCondidatureDto);
      return response.status(HttpStatus.OK).json({
        success: true,
        message: "Application updated successfully",
        data: condidature
      });
    } catch (error: any) {
      return response.status(HttpStatus.BAD_REQUEST).json({
        success: false,
        statusCode: 400,
        message: "Error: update failed - " + error.message
      });
    }
  }

  @UseGuards(AccessTokenGuard)
  @Delete(':id')
  async remove(@Param('id') id: string, @Res() response: Response) {
    try {
      const condidature = await this.condidatureService.remove(+id);
      return response.status(HttpStatus.OK).json({
        success: true,
        message: "Application removed successfully",
        data: { id: condidature }
      });
    } catch (error: any) {
      return response.status(HttpStatus.BAD_REQUEST).json({
        success: false,
        statusCode: 400,
        message: "Error: application not found - " + error.message
      });
    }
  }
}