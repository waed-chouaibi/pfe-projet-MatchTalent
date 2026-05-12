// src/company-candidats/dto/update-company-candidat.dto.ts
import { IsNumber, IsString, IsOptional, Min, Max } from 'class-validator';

export class UpdateCompanyCandidatDto {
  @IsOptional()
  @IsString()
  status?: string;

  @IsOptional()
  @IsNumber()
  @Min(0)
  @Max(100)
  matchScore?: number;
}