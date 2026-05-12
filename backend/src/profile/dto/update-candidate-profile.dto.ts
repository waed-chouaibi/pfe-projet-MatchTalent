// src/profile/dto/update-candidate-profile.dto.ts
import { IsString, IsOptional, IsNumber, IsArray, IsEmail, IsUrl, Min, Max, IsInt } from 'class-validator';
import { Type } from 'class-transformer';

export class SkillDto {
    @IsString()
    nom!: string;
}

export class ExperienceDto {
    @IsOptional()
    @IsNumber()
    id?: number;

    @IsString()
    titre!: string;

    @IsString()
    entreprise!: string;

    @IsString()
    dateDebut!: string;

    @IsOptional()
    @IsString()
    dateFin?: string;

    @IsOptional()
    @IsString()
    description?: string;
}

export class EducationDto {
    @IsOptional()
    @IsNumber()
    id?: number;

    @IsString()
    diplome!: string;

    @IsString()
    etablissement!: string;

    @IsString()
    anneeObtention!: string;

    @IsOptional()
    @IsString()
    description?: string;
}

export class CertificationDto {
    @IsOptional()
    @IsNumber()
    id?: number;

    @IsString()
    nom!: string;

    @IsString()
    organisme!: string;

    @IsString()
    dateObtention!: string;
}

export class UpdateCandidateProfileDto {
    // Personal info
    @IsOptional()
    @IsString()
    nom?: string;

    @IsOptional()
    @IsString()
    prenom?: string;

    @IsOptional()
    @IsEmail()
    email?: string;

    @IsOptional()
    @IsString()
    telephone?: string;

    @IsOptional()
    @IsString()
    ville?: string;

    @IsOptional()
    @IsString()
    country?: string;

    // Professional info
    @IsOptional()
    @IsString()
    titre?: string;

    @IsOptional()
    @IsString()
    bio?: string;

    @IsOptional()
    @IsString()
    niveauEtudes?: string;

    @IsOptional()
    @IsNumber()
    @Type(() => Number)
    @IsInt()
    @Min(0)
    @Max(50)
    anneeExperience?: number;

    // Social & links
    @IsOptional()
    @IsUrl()
    website?: string;

    @IsOptional()
    @IsUrl()
    linkedin?: string;

    @IsOptional()
    @IsUrl()
    github?: string;

    // Profile images
    @IsOptional()
    @IsString()
    imageURL?: string;

    @IsOptional()
    @IsString()
    coverImage?: string;

    // Arrays
    @IsOptional()
    @IsArray()
    @Type(() => SkillDto)
    skills?: SkillDto[];

    @IsOptional()
    @IsArray()
    @Type(() => ExperienceDto)
    experiences?: ExperienceDto[];

    @IsOptional()
    @IsArray()
    @Type(() => EducationDto)
    education?: EducationDto[];

    @IsOptional()
    @IsArray()
    @Type(() => CertificationDto)
    certifications?: CertificationDto[];
}