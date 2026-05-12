// src/candidat/dto/create-candidat.dto.ts
import { Type } from "class-transformer";
import { IsDate, IsNumber, IsOptional, IsString, MinLength, IsNotEmpty, IsLatitude, IsLongitude } from "class-validator";
import { CreateUtilisateurDto } from "../../utilisateur/dto/create-utilisateur.dto";

export class CreateCandidatDto extends CreateUtilisateurDto {
    @Type(() => Date)
    @IsDate()
    @IsNotEmpty()
    dateNaissance!: Date;

    @IsString()
    @IsNotEmpty()
    ville!: string;

    @IsOptional()
    @IsLatitude()
    @Type(() => Number)
    latitude?: number;

    @IsOptional()
    @IsLongitude()
    @Type(() => Number)
    longitude?: number;

    @IsOptional()
    @IsString()
    country?: string;

    @IsString()
    @IsNotEmpty()
    niveauEtudes!: string;

    @Type(() => Number)
    @IsNumber()
    @IsNotEmpty()
    anneeExperience!: number;

    @IsString()
    @IsOptional()
    imageURL?: string | null;
}