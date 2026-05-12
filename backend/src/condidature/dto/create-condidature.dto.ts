// src/condidature/dto/create-condidature.dto.ts
import { IsDate, IsNumber, IsString, IsOptional, IsInt, Min, Max } from "class-validator";
import { Type } from "class-transformer";

export class CreateCondidatureDto {
    @IsOptional()
    @Type(() => Date)
    @IsDate()
    dateCandidature?: Date;

    @IsOptional()
    @IsString()
    statut?: string;

    @IsOptional()
    @IsNumber()
    @IsInt()
    @Min(0)
    @Max(100)
    scoreCompatibilite?: number;

    // ✅ ADD THESE FIELDS - Required for creating application
    @IsOptional()
    @IsInt()
    offreemploiId?: number;

    @IsOptional()
    @IsInt()
    candidatId?: number;
}