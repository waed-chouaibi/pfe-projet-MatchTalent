// src/reports/reports.controller.ts - CORRECTED VERSION
import { 
  Controller, 
  Get, 
  Post, 
  Put, 
  Delete, 
  Body, 
  Param, 
  Query, 
  UseGuards,
  Res,
  HttpStatus,
  Logger
} from '@nestjs/common';
import { Response } from 'express';
import { ReportsService } from './reports.service';
import { AccessTokenGuard } from '../common/guards/accessToken.guard';
import { RolesGuard } from '../common/guards/roles.guard';
import { Roles } from '../common/decorators/roles.decorator';
import { GetCurrentUser } from '../common/decorators/getCurrentUser.decorator';
import { CreateReportDto } from './dto/create-report.dto';
import * as fs from 'fs';

@Controller('reports')
@UseGuards(AccessTokenGuard, RolesGuard)
@Roles('admin')
export class ReportsController {
  private readonly logger = new Logger(ReportsController.name);

  constructor(private readonly reportsService: ReportsService) {}

  @Post()
  async create(
    @GetCurrentUser() user: any,
    @Body() dto: CreateReportDto,
    @Res() response: Response,
  ) {
    try {
      const report = await this.reportsService.create(user.id, dto);
      return response.status(HttpStatus.CREATED).json({
        success: true,
        data: report,
      });
    } catch (error: any) {
      return response.status(HttpStatus.BAD_REQUEST).json({
        success: false,
        message: error.message,
      });
    }
  }

  @Post(':id/generate')
  async generate(
    @Param('id') id: string,
    @GetCurrentUser() user: any,
    @Res() response: Response,
  ) {
    try {
      const result = await this.reportsService.generateReport(parseInt(id), user.id);
      return response.status(HttpStatus.OK).json({
        success: true,
        data: result,
      });
    } catch (error: any) {
      return response.status(HttpStatus.BAD_REQUEST).json({
        success: false,
        message: error.message,
      });
    }
  }

  @Get()
  async findAll(
    @Query('page') page: number = 1,
    @Query('limit') limit: number = 20,
    @Res() response: Response,
  ) {
    try {
      const result = await this.reportsService.findAll(page, limit);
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

  @Get(':id')
  async findOne(@Param('id') id: string, @Res() response: Response) {
    try {
      const report = await this.reportsService.findOne(parseInt(id));
      return response.status(HttpStatus.OK).json({
        success: true,
        data: report,
      });
    } catch (error: any) {
      return response.status(HttpStatus.NOT_FOUND).json({
        success: false,
        message: error.message,
      });
    }
  }

  @Get(':id/download')
  async download(@Param('id') id: string, @Res() response: Response) {
    try {
      const { filepath, filename } = await this.reportsService.downloadReport(parseInt(id));
      
      const file = fs.createReadStream(filepath);
      const contentType = this.getContentType(filename);
      
      response.setHeader('Content-Type', contentType);
      response.setHeader('Content-Disposition', `attachment; filename="${filename}"`);
      
      file.pipe(response);
    } catch (error: any) {
      return response.status(HttpStatus.NOT_FOUND).json({
        success: false,
        message: error.message,
      });
    }
  }

  @Put(':id')
  async update(
    @Param('id') id: string,
    @Body() dto: Partial<CreateReportDto>,
    @Res() response: Response,
  ) {
    try {
      const report = await this.reportsService.update(parseInt(id), dto);
      return response.status(HttpStatus.OK).json({
        success: true,
        data: report,
      });
    } catch (error: any) {
      return response.status(HttpStatus.BAD_REQUEST).json({
        success: false,
        message: error.message,
      });
    }
  }

  @Delete(':id')
  async delete(@Param('id') id: string, @Res() response: Response) {
    try {
      await this.reportsService.delete(parseInt(id));
      return response.status(HttpStatus.OK).json({
        success: true,
        message: 'Report deleted successfully',
      });
    } catch (error: any) {
      return response.status(HttpStatus.NOT_FOUND).json({
        success: false,
        message: error.message,
      });
    }
  }

  private getContentType(filename: string): string {
    const ext = filename.split('.').pop()?.toLowerCase();
    switch (ext) {
      case 'pdf': return 'application/pdf';
      case 'xlsx': return 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet';
      case 'csv': return 'text/csv';
      default: return 'application/octet-stream';
    }
  }
}