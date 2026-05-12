// src/company-analytics/dto/create-company-analytic.dto.ts
import { IsNumber, IsString, IsOptional } from 'class-validator';

export class CreateCompanyAnalyticDto {
  @IsNumber()
  companyId!: number;

  @IsString()
  metricType!: string;

  @IsNumber()
  value!: number;

  @IsOptional()
  @IsString()
  period?: string;
}