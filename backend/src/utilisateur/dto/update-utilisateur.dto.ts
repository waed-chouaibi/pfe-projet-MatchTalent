import { IsString, IsOptional, IsEmail, IsDate, IsNumber } from 'class-validator';
import { Type } from 'class-transformer';

export class UpdateUtilisateurDto {
  @IsString()
  @IsOptional()
  nom?: string;

  @IsString()
  @IsOptional()
  prenom?: string;

  @IsEmail()
  @IsOptional()
  email?: string;

  @IsString()
  @IsOptional()
  password?: string;

  @IsString()
  @IsOptional()
  telephone?: string;

  @IsString()
  @IsOptional()
  ville?: string;

  @IsString()
  @IsOptional()
  niveauEtudes?: string;

  @IsNumber()
  @IsOptional()
  anneeExperience?: number;

  @IsString()
  @IsOptional()
  imageURL?: string;

  @IsString()
  @IsOptional()
  nomEntreprise?: string;

  @IsString()
  @IsOptional()
  secteurActivite?: string;

  @IsString()
  @IsOptional()
  taille?: string;

  @IsString()
  @IsOptional()
  stripeCustomerId?: string;

  @IsString()
  @IsOptional()
  refreshToken?: string | null;
}

