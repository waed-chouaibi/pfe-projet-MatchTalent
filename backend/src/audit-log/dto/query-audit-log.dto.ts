// src/audit-log/dto/query-audit-log.dto.ts
import { IsOptional, IsEnum, IsDateString, IsNumber, Min, Max, IsString } from 'class-validator';
import { Type } from 'class-transformer';
import { AuditAction, AuditEntityType } from '../entities/audit-log.entity';

export class QueryAuditLogDto {
  @IsOptional()
  @IsNumber()
  @Type(() => Number)
  adminId?: number;

  @IsOptional()
  @IsEnum(AuditAction)
  action?: AuditAction;

  @IsOptional()
  @IsEnum(AuditEntityType)
  entityType?: AuditEntityType;

  @IsOptional()
  @IsNumber()
  @Type(() => Number)
  entityId?: number;

  @IsOptional()
  @IsDateString()
  startDate?: string;

  @IsOptional()
  @IsDateString()
  endDate?: string;

  @IsOptional()
  @IsNumber()
  @Type(() => Number)
  @Min(1)
  page?: number = 1;

  @IsOptional()
  @IsNumber()
  @Type(() => Number)
  @Min(1)
  @Max(100)
  limit?: number = 20;

  @IsOptional()
  @IsString()
  sortBy?: string = 'createdAt';

  @IsOptional()
  @IsString()
  sortOrder?: 'ASC' | 'DESC' = 'DESC';
}