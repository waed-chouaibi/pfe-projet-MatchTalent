import { IsNotEmpty, IsNumber, IsOptional, IsString } from 'class-validator';

export class CreateRecentlyviweDto {
  @IsNumber()
  @IsNotEmpty()
  jobId!: number;

  @IsString()
  @IsNotEmpty()
  title!: string;

  @IsString()
  @IsNotEmpty()
  company!: string;

  @IsString()
  @IsNotEmpty()
  location!: string;

  @IsString()
  @IsNotEmpty()
  type!: string;

  @IsString()
  @IsOptional()
  salary!: string;

  @IsString()
  @IsOptional()
  logo!: string;

  @IsNumber()
  @IsOptional()
  userId?: number;
}