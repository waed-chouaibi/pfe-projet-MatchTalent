// src/reports/dto/create-report.dto.ts
import { 
  IsString, 
  IsEnum, 
  IsOptional, 
  IsObject, 
  IsDateString,
  IsNumber,
  Min
} from 'class-validator';
import { ReportType, ReportFormat, ReportFrequency } from '../entities/report.entity';

export class CreateReportDto {
  @IsString()
  name!: string;

  @IsOptional()
  @IsString()
  description?: string;

  @IsEnum(ReportType)
  type!: ReportType;

  @IsOptional()
  @IsEnum(ReportFormat)
  format?: ReportFormat = ReportFormat.PDF;

  @IsOptional()
  @IsEnum(ReportFrequency)
  frequency?: ReportFrequency = ReportFrequency.ONE_TIME;

  @IsOptional()
  @IsObject()
  filters?: any;

  @IsOptional()
  @IsObject()
  configuration?: any;

  @IsOptional()
  @IsDateString()
  scheduledAt?: string;
}
