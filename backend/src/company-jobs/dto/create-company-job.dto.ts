// src/company-jobs/dto/create-company-job.dto.ts
import { IsString, IsNotEmpty, IsOptional, IsNumber, Min, IsIn } from 'class-validator';

export class CreateCompanyJobDto {
  @IsString()
  @IsNotEmpty({ message: 'Job title is required' })
  titre!: string;

  @IsString()
  @IsNotEmpty({ message: 'Job description is required' })
  description!: string;

  @IsString()
  @IsNotEmpty({ message: 'Location is required' })
  lieu!: string;

  @IsString()
  @IsNotEmpty({ message: 'Contract type is required' })
  @IsIn(['CDI', 'CDD', 'Stage', 'Alternance', 'Freelance'], { message: 'Invalid contract type' })
  typeContrat!: string;

  @IsString()
  @IsOptional()
  salaire?: string;

  @IsString()
  @IsOptional()
  competencesReuises?: string;

  @IsString()
  @IsOptional()
  niveauEtudesRequises?: string;

  @IsNumber()
  @IsOptional()
  @Min(0)
  anneesExperienceMin?: number;
}

export class UpdateCompanyJobDto {
  @IsString()
  @IsOptional()
  titre?: string;

  @IsString()
  @IsOptional()
  description?: string;

  @IsString()
  @IsOptional()
  lieu?: string;

  @IsString()
  @IsOptional()
  typeContrat?: string;

  @IsString()
  @IsOptional()
  salaire?: string;
}