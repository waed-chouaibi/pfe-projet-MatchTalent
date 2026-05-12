// src/audit-log/dto/create-audit-log.dto.ts
import { 
  IsEnum, 
  IsOptional, 
  IsNumber, 
  IsString, 
  IsObject,
  IsBoolean,
  IsIP,
  IsInt
} from 'class-validator';
import { AuditAction, AuditEntityType } from '../entities/audit-log.entity';

export class CreateAuditLogDto {
  @IsNumber()
  @IsInt()
  adminId!: number;

  @IsEnum(AuditAction)
  action!: AuditAction;

  @IsEnum(AuditEntityType)
  entityType!: AuditEntityType;

  @IsOptional()
  @IsNumber()
  @IsInt()
  entityId?: number;

  @IsOptional()
  @IsObject()
  oldData?: any;

  @IsOptional()
  @IsObject()
  newData?: any;

  @IsOptional()
  @IsString()
  description?: string;

  @IsOptional()
  @IsIP()
  ipAddress?: string;

  @IsOptional()
  @IsString()
  userAgent?: string;

  @IsOptional()
  @IsString()
  requestMethod?: string;

  @IsOptional()
  @IsString()
  requestUrl?: string;

  @IsOptional()
  @IsNumber()
  durationMs?: number;

  @IsOptional()
  @IsBoolean()
  isError?: boolean;

  @IsOptional()
  @IsString()
  errorMessage?: string;
}