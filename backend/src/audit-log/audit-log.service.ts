// src/audit-log/audit-log.service.ts - COMPLETE FIXED VERSION
import { Injectable, Logger, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository, Between, FindOptionsWhere } from 'typeorm';
import { AuditLog, AuditAction, AuditEntityType } from './entities/audit-log.entity';
import { CreateAuditLogDto } from './dto/create-audit-log.dto';
import { QueryAuditLogDto } from './dto/query-audit-log.dto';
import { Request } from 'express';

@Injectable()
export class AuditLogService {
  private readonly logger = new Logger(AuditLogService.name);

  constructor(
    @InjectRepository(AuditLog)
    private auditLogRepository: Repository<AuditLog>,
  ) {}

  async create(dto: CreateAuditLogDto): Promise<AuditLog> {
    try {
      const log = this.auditLogRepository.create(dto);
      const saved = await this.auditLogRepository.save(log);
      
      this.logger.log(`📝 Audit log created: ${dto.action} on ${dto.entityType} by admin ${dto.adminId}`);
      return saved;
    } catch (error: any) {
      this.logger.error(`Failed to create audit log: ${error.message}`);
      throw error;
    }
  }

  async createFromRequest(
    adminId: number,
    action: AuditAction,
    entityType: AuditEntityType,
    entityId: number | null,
    oldData: any,
    newData: any,
    req: Request,
    description?: string,
  ): Promise<AuditLog> {
    return this.create({
      adminId,
      action,
      entityType,
      entityId: entityId || undefined,
      oldData: oldData ? this.sanitizeData(oldData) : undefined,
      newData: newData ? this.sanitizeData(newData) : undefined,
      description,
      ipAddress: this.getClientIp(req),
      userAgent: req.headers['user-agent'],
      requestMethod: req.method,
      requestUrl: req.url,
    });
  }

  async findAll(query: QueryAuditLogDto) {
    // Extract pagination parameters with default values
    const page = query.page || 1;
    const limit = query.limit || 20;
    const sortBy = query.sortBy || 'createdAt';
    const sortOrder = query.sortOrder || 'DESC';
    
    // Build where conditions
    const where: FindOptionsWhere<AuditLog> = {};
    
    if (query.adminId) where.adminId = query.adminId;
    if (query.action) where.action = query.action;
    if (query.entityType) where.entityType = query.entityType;
    if (query.entityId) where.entityId = query.entityId;
    
    if (query.startDate && query.endDate) {
      where.createdAt = Between(
        new Date(query.startDate),
        new Date(query.endDate),
      );
    }
    
    // Execute query with proper typing
    const [items, total] = await this.auditLogRepository.findAndCount({
      where,
      relations: ['admin'],
      order: { [sortBy]: sortOrder.toUpperCase() as 'ASC' | 'DESC' },
      skip: (page - 1) * limit,
      take: limit,
    });
    
    return {
      items,
      total,
      page,
      limit,
      totalPages: Math.ceil(total / limit),
    };
  }

  async findOne(id: number): Promise<AuditLog> {
    const log = await this.auditLogRepository.findOne({
      where: { id },
      relations: ['admin'],
    });
    
    if (!log) {
      throw new NotFoundException(`Audit log with ID ${id} not found`);
    }
    
    return log;
  }

  async getEntityLogs(entityType: AuditEntityType, entityId: number) {
    return this.auditLogRepository.find({
      where: { entityType, entityId },
      relations: ['admin'],
      order: { createdAt: 'DESC' },
    });
  }

  async getAdminLogs(adminId: number, limit: number = 50) {
    return this.auditLogRepository.find({
      where: { adminId },
      relations: ['admin'],
      order: { createdAt: 'DESC' },
      take: limit,
    });
  }

  async getActivitySummary(days: number = 7) {
    const startDate = new Date();
    startDate.setDate(startDate.getDate() - days);
    
    const logs = await this.auditLogRepository.find({
      where: {
        createdAt: Between(startDate, new Date()),
      },
    });
    
    const summary = {
      totalActions: logs.length,
      byAction: {} as Record<AuditAction, number>,
      byEntityType: {} as Record<AuditEntityType, number>,
      dailyBreakdown: {} as Record<string, number>,
      topAdmins: {} as Record<number, number>,
    };
    
    for (const log of logs) {
      summary.byAction[log.action] = (summary.byAction[log.action] || 0) + 1;
      summary.byEntityType[log.entityType] = (summary.byEntityType[log.entityType] || 0) + 1;
      const dateKey = log.createdAt.toISOString().split('T')[0];
      summary.dailyBreakdown[dateKey] = (summary.dailyBreakdown[dateKey] || 0) + 1;
      summary.topAdmins[log.adminId] = (summary.topAdmins[log.adminId] || 0) + 1;
    }
    
    return summary;
  }

  async deleteOldLogs(daysToKeep: number = 90): Promise<number> {
    const cutoffDate = new Date();
    cutoffDate.setDate(cutoffDate.getDate() - daysToKeep);
    
    const result = await this.auditLogRepository
      .createQueryBuilder()
      .delete()
      .where('createdAt < :cutoffDate', { cutoffDate })
      .execute();
    
    this.logger.log(`🗑️ Deleted ${result.affected} audit logs older than ${daysToKeep} days`);
    return result.affected || 0;
  }

  async exportToCsv(query: QueryAuditLogDto): Promise<string> {
    const result = await this.findAll({ ...query, limit: 10000 });
    const items = result.items;
    
    const headers = ['ID', 'Admin ID', 'Action', 'Entity Type', 'Entity ID', 'Description', 'IP Address', 'Created At'];
    const rows = items.map(log => [
      log.id,
      log.adminId,
      log.action,
      log.entityType,
      log.entityId || '',
      log.description || '',
      log.ipAddress || '',
      log.createdAt.toISOString(),
    ]);
    
    const csvContent = [
      headers.join(','),
      ...rows.map(row => row.map(cell => `"${String(cell).replace(/"/g, '""')}"`).join(','))
    ].join('\n');
    
    return csvContent;
  }

  private sanitizeData(data: any): any {
    if (!data) return null;
    
    const sensitiveFields = ['password', 'refreshToken', 'token', 'secret', 'apiKey'];
    const sanitized = { ...data };
    
    for (const field of sensitiveFields) {
      if (sanitized[field]) {
        sanitized[field] = '***REDACTED***';
      }
    }
    
    return sanitized;
  }

  private getClientIp(req: Request): string {
    const xForwardedFor = req.headers['x-forwarded-for'] as string;
    if (xForwardedFor) {
      return xForwardedFor.split(',')[0].trim();
    }
    return req.ip || req.socket.remoteAddress || 'unknown';
  }
}