// src/profile/dto/update-company-profile.dto.ts
import { IsString, IsOptional, IsEmail, IsUrl, IsNumber, Min, Max, IsInt } from 'class-validator';
import { Type } from 'class-transformer';

export class UpdateCompanyProfileDto {
    // Company info
    @IsOptional()
    @IsString()
    nomEntreprise?: string;

    @IsOptional()
    @IsString()
    secteurActivite?: string;

    @IsOptional()
    @IsString()
    taille?: string;

    @IsOptional()
    @IsString()
    ville?: string;

    @IsOptional()
    @IsString()
    country?: string;

    // Description
    @IsOptional()
    @IsString()
    description?: string;

    @IsOptional()
    @IsString()
    bio?: string;

    // Contact
    @IsOptional()
    @IsEmail()
    email?: string;

    @IsOptional()
    @IsString()
    telephone?: string;

    // Social & links
    @IsOptional()
    @IsUrl()
    website?: string;

    @IsOptional()
    @IsUrl()
    linkedin?: string;

    @IsOptional()
    @IsUrl()
    twitter?: string;

    // Company details
    @IsOptional()
    @IsNumber()
    @Type(() => Number)
    @IsInt()
    @Min(1800)
    @Max(new Date().getFullYear())
    foundedYear?: number;

    @IsOptional()
    @IsString()
    employeesCount?: string;

    // Profile images
    @IsOptional()
    @IsString()
    logo?: string;

    @IsOptional()
    @IsString()
    coverImage?: string;
}