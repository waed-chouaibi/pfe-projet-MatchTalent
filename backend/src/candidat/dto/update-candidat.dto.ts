// src/candidat/dto/update-candidat.dto.ts
import { PartialType } from '@nestjs/mapped-types';
import { CreateCandidatDto } from './create-candidat.dto';
import { IsOptional, IsString, IsNumber, IsDate } from 'class-validator';
import { Type } from 'class-transformer';

export class UpdateCandidatDto extends PartialType(CreateCandidatDto) {
    @IsOptional()
    @IsString()
    nom?: string;

    @IsOptional()
    @IsString()
    prenom?: string;

    @IsOptional()
    @IsString()
    email?: string;

    @IsOptional()
    @IsString()
    telephone?: string;

    @IsOptional()
    @IsDate()
    @Type(() => Date)
    dateNaissance?: Date;

    @IsOptional()
    @IsString()
    ville?: string;

    @IsOptional()
    @IsString()
    niveauEtudes?: string;

    @IsOptional()
    @IsNumber()
    @Type(() => Number)
    anneeExperience?: number;

    @IsOptional()
    @IsString()
    imageURL?: string;

    @IsOptional()
    @IsString()
    password?: string;

    @IsOptional()
    @IsDate()
    @Type(() => Date)
    dateInscription?: Date;
}