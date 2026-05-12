import { IsArray, IsOptional, IsString, ValidateNested } from 'class-validator';
import { Type } from 'class-transformer';

export class ExperienceDto {
  @IsOptional() @IsString() titre?: string;
  @IsOptional() @IsString() entreprise?: string;
  @IsOptional() @IsString() dateDebut?: string;
  @IsOptional() @IsString() dateFin?: string;
  @IsOptional() @IsString() description?: string;
}

export class EducationDto {
  @IsOptional() @IsString() diplome?: string;
  @IsOptional() @IsString() etablissement?: string;
  @IsOptional() @IsString() anneeObtention?: string;
  @IsOptional() @IsString() description?: string;
}

export class RequestAiScoreDto {
  @IsOptional() @IsArray() @IsString({ each: true })
  skills?: string[];

  @IsOptional() @IsString() bio?: string;
  @IsOptional() @IsString() title?: string;
  @IsOptional() @IsString() firstName?: string;
  @IsOptional() @IsString() lastName?: string;
  @IsOptional() @IsString() location?: string;
  @IsOptional() @IsString() phone?: string;
  @IsOptional() @IsString() website?: string;
  @IsOptional() @IsString() linkedin?: string;
  @IsOptional() @IsString() github?: string;
  @IsOptional() @IsString() avatar?: string;

  @IsOptional()
  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => ExperienceDto)
  experiences?: ExperienceDto[];

  @IsOptional()
  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => EducationDto)
  education?: EducationDto[];
}


