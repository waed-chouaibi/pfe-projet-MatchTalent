// src/company-candidats/dto/create-company-candidat.dto.ts
import { IsNumber, IsString, IsOptional } from 'class-validator';

export class CreateCompanyCandidatDto {
  @IsNumber()
  companyId!: number;

  @IsNumber()
  candidatId!: number;

  @IsOptional()
  @IsNumber()
  jobId?: number;

  @IsOptional()
  @IsString()
  status?: string;
}

