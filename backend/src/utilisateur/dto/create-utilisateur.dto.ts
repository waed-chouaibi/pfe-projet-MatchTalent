// src/utilisateur/dto/create-utilisateur.dto.ts
import { Type } from "class-transformer";
import { IsDate, IsEmail, IsNotEmpty, IsOptional, IsString, MinLength } from "class-validator";

export class CreateUtilisateurDto {
    @IsString()
    @IsNotEmpty()
    nom!: string;

    @IsString()
    @IsNotEmpty()
    prenom!: string;

    @IsEmail()
    @IsNotEmpty()
    email!: string;

    @IsString()
    @IsNotEmpty()
    @MinLength(6)
    password!: string;

    @IsString()
    @IsNotEmpty()
    telephone!: string;

    @IsDate()
    @Type(() => Date)
    @IsNotEmpty()
    dateInscription!: Date;

    @IsString()
    @IsOptional()
    refreshToken?: string | null;

    @IsString()
    @IsOptional()
    role?: string;
}