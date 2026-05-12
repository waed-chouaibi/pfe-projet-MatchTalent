// src/audit-log/audit-log.controller.ts - CORRECTED VERSION
import { 
  Controller, 
  Get, 
  Post, 
  Query, 
  Param, 
  Delete, 
  UseGuards,
  Res,
  HttpStatus,
  Logger
} from '@nestjs/common';
import { Response } from 'express';
import { AuditLogService } from './audit-log.service';
import { AccessTokenGuard } from '../common/guards/accessToken.guard';
import { RolesGuard } from '../common/guards/roles.guard';
import { Roles } from '../common/decorators/roles.decorator';
import { GetCurrentUser } from '../common/decorators/getCurrentUser.decorator';
import { QueryAuditLogDto } from './dto/query-audit-log.dto';

@Controller('audit-logs')
@UseGuards(AccessTokenGuard, RolesGuard)
@Roles('admin')
export class AuditLogController {
  private readonly logger = new Logger(AuditLogController.name);

  constructor(private readonly auditLogService: AuditLogService) {}

  @Get()
  async findAll(@Query() query: QueryAuditLogDto, @Res() response: Response) {
    try {
      const result = await this.auditLogService.findAll(query);
      return response.status(HttpStatus.OK).json({
        success: true,
        data: result,
      });
    } catch (error: any) {
      this.logger.error(`Error fetching audit logs: ${error.message}`);
      return response.status(HttpStatus.INTERNAL_SERVER_ERROR).json({
        success: false,
        message: error.message,
      });
    }
  }

  @Get('summary')
  async getSummary(@Query('days') days: number, @Res() response: Response) {
    try {
      const summary = await this.auditLogService.getActivitySummary(days || 7);
      return response.status(HttpStatus.OK).json({
        success: true,
        data: summary,
      });
    } catch (error: any) {
      return response.status(HttpStatus.INTERNAL_SERVER_ERROR).json({
        success: false,
        message: error.message,
      });
    }
  }

  @Get('admin/:adminId')
  async getAdminLogs(
    @Param('adminId') adminId: string,
    @Query('limit') limit: number,
    @Res() response: Response,
  ) {
    try {
      const logs = await this.auditLogService.getAdminLogs(parseInt(adminId), limit || 50);
      return response.status(HttpStatus.OK).json({
        success: true,
        data: logs,
      });
    } catch (error: any) {
      return response.status(HttpStatus.INTERNAL_SERVER_ERROR).json({
        success: false,
        message: error.message,
      });
    }
  }

  @Get('entity/:type/:id')
  async getEntityLogs(
    @Param('type') type: string,
    @Param('id') id: string,
    @Res() response: Response,
  ) {
    try {
      const logs = await this.auditLogService.getEntityLogs(type as any, parseInt(id));
      return response.status(HttpStatus.OK).json({
        success: true,
        data: logs,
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
      const log = await this.auditLogService.findOne(parseInt(id));
      return response.status(HttpStatus.OK).json({
        success: true,
        data: log,
      });
    } catch (error: any) {
      return response.status(HttpStatus.NOT_FOUND).json({
        success: false,
        message: error.message,
      });
    }
  }

  @Get('export/csv')
  async exportToCsv(@Query() query: QueryAuditLogDto, @Res() response: Response) {
    try {
      const csv = await this.auditLogService.exportToCsv(query);
      
      response.setHeader('Content-Type', 'text/csv');
      response.setHeader('Content-Disposition', `attachment; filename=audit-logs-${Date.now()}.csv`);
      
      return response.status(HttpStatus.OK).send(csv);
    } catch (error: any) {
      return response.status(HttpStatus.INTERNAL_SERVER_ERROR).json({
        success: false,
        message: error.message,
      });
    }
  }

  @Delete('cleanup')
  async cleanupOldLogs(@Query('days') days: number, @Res() response: Response) {
    try {
      const deletedCount = await this.auditLogService.deleteOldLogs(days || 90);
      return response.status(HttpStatus.OK).json({
        success: true,
        message: `Deleted ${deletedCount} old audit logs`,
        data: { deletedCount },
      });
    } catch (error: any) {
      return response.status(HttpStatus.INTERNAL_SERVER_ERROR).json({
        success: false,
        message: error.message,
      });
    }
  }
}