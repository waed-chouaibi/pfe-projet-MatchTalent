// src/jobsbylocation/jobsbylocation.controller.ts
import { Controller, Get, Query, Res, HttpStatus } from '@nestjs/common';
import { JobsbylocationService } from './jobsbylocation.service';
import { SmartSearchDto } from './dto/smart-search.dto';
import { Response } from 'express';

@Controller('jobsbylocation')
export class JobsbylocationController {
  constructor(private readonly jobsbylocationService: JobsbylocationService) {}

  @Get('smart')
  async smartSearch(@Query() query: SmartSearchDto, @Res() response: Response) {
    try {
      const result = await this.jobsbylocationService.smartSearch(query);
      return response.status(HttpStatus.OK).json(result);
    } catch (error: any) {
      return response.status(HttpStatus.BAD_REQUEST).json({
        success: false,
        message: error.message,
      });
    }
  }

  @Get()
  async findAll(@Res() response: Response) {
    try {
      const jobs = await this.jobsbylocationService.findAll();
      return response.status(HttpStatus.OK).json({
        success: true,
        data: jobs,
      });
    } catch (error: any) {
      return response.status(HttpStatus.BAD_REQUEST).json({
        success: false,
        message: error.message,
      });
    }
  }

  @Get(':id')
  async findOne(@Query('id') id: string, @Res() response: Response) {
    try {
      const job = await this.jobsbylocationService.findOne(+id);
      return response.status(HttpStatus.OK).json({
        success: true,
        data: job,
      });
    } catch (error: any) {
      return response.status(HttpStatus.BAD_REQUEST).json({
        success: false,
        message: error.message,
      });
    }
  }
}