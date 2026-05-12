// src/offreemploi/dto/create-offreemploi.dto.ts
import { IsNumber, IsString, IsOptional, Min, Max } from "class-validator";
import { Type } from "class-transformer";

export class CreateOffreemploiDto {
    @IsString()
    titre!: string;

    @IsString()
    description!: string;

    @IsString()
    competencesReuises!: string;

    @IsString()
    niveauEtudesRequises!: string;

    @IsNumber()
    @Min(0)
    anneesExperienceMin!: number;

    @IsString()
    typeContrat!: string;

    @IsNumber()
    @Min(0)
    salaireMin!: number;

    @IsNumber()
    @Min(0)
    salaireMax!: number;

    @IsString()
    ville!: string;

    @IsOptional()
    @IsNumber({ maxDecimalPlaces: 7 })
    @Type(() => Number)
    latitude?: number;

    @IsOptional()
    @IsNumber({ maxDecimalPlaces: 7 })
    @Type(() => Number)
    longitude?: number;

    @IsOptional()
    @IsString()
    country?: string;

    @IsNumber()
    entrepriseId!: number;
}