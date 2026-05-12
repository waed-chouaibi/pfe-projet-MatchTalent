
// src/reports/dto/generate-report.dto.ts
import { IsEnum, IsDateString, IsOptional, IsObject, IsNumber } from 'class-validator';
import { ReportFormat } from '../entities/report.entity';

export class GenerateReportDto {
  @IsEnum(ReportFormat)
  format!: ReportFormat;

  @IsDateString()
  startDate!: string;

  @IsDateString()
  endDate!: string;

  @IsOptional()
  @IsObject()
  filters?: any;

  @IsOptional()
  @IsNumber()
  reportId?: number;
}