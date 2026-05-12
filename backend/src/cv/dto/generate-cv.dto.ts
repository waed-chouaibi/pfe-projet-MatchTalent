import { IsString, IsNotEmpty, IsOptional, IsNumber } from "class-validator";

export class GenerateCvDto {
  @IsString()
  @IsNotEmpty()
  contextRe!: string;

  @IsString()
  @IsNotEmpty()
  exigences!: string;

  @IsOptional()
  @IsNumber()
  candidatId?: number;

  @IsOptional()
  @IsNumber()
  cvId?: number;
}