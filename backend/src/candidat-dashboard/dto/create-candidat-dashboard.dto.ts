// candidat-dashboard/dto/create-candidat-dashboard.dto.ts
import { IsNumber, IsOptional, IsString } from 'class-validator';

export class CreateCandidatDashboardDto {
  @IsNumber()
  candidatId!: number;

  @IsOptional()
  @IsString()
  period?: string;
}

export class UpdateCandidatDashboardDto {
  @IsOptional()
  @IsString()
  period?: string;
}