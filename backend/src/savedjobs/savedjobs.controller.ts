// src/savedjobs/savedjobs.controller.ts
import { Controller, Get, Post, Body, Delete, Param, UseGuards, Req, Res, HttpStatus } from '@nestjs/common';
import { SavedjobsService } from './savedjobs.service';
import { CreateSavedjobDto } from './dto/create-savedjob.dto';
import { AccessTokenGuard } from '../common/guards/accessToken.guard';
import { Response, Request } from 'express';

interface CustomRequest extends Request {
  user: {
    sub: number;
    username: string;
    role?: string;
  };
}

@Controller('savedjobs')
@UseGuards(AccessTokenGuard)
export class SavedjobsController {
  constructor(private readonly savedjobsService: SavedjobsService) {}

  @Post()
  async create(@Req() req: CustomRequest, @Body() createSavedjobDto: CreateSavedjobDto, @Res() response: Response) {
    try {
      const candidatId = req.user.sub;
      const savedJob = await this.savedjobsService.create(candidatId, createSavedjobDto.jobId);
      
      return response.status(HttpStatus.CREATED).json({
        success: true,
        message: "Job saved successfully",
        data: savedJob
      });
    } catch (error: any) {
      return response.status(HttpStatus.BAD_REQUEST).json({
        success: false,
        message: error.message
      });
    }
  }

  @Get()
  async findAll(@Req() req: CustomRequest, @Res() response: Response) {
    try {
      const candidatId = req.user.sub;
      const savedJobs = await this.savedjobsService.findAll(candidatId);
      
      return response.status(HttpStatus.OK).json({
        success: true,
        data: savedJobs
      });
    } catch (error: any) {
      console.error('Error fetching saved jobs:', error);
      return response.status(HttpStatus.OK).json({
        success: true,
        data: []
      });
    }
  }

  @Delete(':jobId')
  async remove(@Req() req: CustomRequest, @Param('jobId') jobId: string, @Res() response: Response) {
    try {
      const candidatId = req.user.sub;
      await this.savedjobsService.remove(candidatId, +jobId);
      
      return response.status(HttpStatus.OK).json({
        success: true,
        message: "Job removed from saved"
      });
    } catch (error: any) {
      return response.status(HttpStatus.BAD_REQUEST).json({
        success: false,
        message: error.message
      });
    }
  }

  @Get('check/:jobId')
  async isSaved(@Req() req: CustomRequest, @Param('jobId') jobId: string, @Res() response: Response) {
    try {
      const candidatId = req.user.sub;
      const isSaved = await this.savedjobsService.isSaved(candidatId, +jobId);
      
      return response.status(HttpStatus.OK).json({
        success: true,
        data: { isSaved }
      });
    } catch (error: any) {
      return response.status(HttpStatus.BAD_REQUEST).json({
        success: false,
        message: error.message
      });
    }
  }
}