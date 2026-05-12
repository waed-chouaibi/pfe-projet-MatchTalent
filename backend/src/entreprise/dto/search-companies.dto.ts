// src/entreprise/dto/search-companies.dto.ts - COMPLETE CORRECTED VERSION
import { IsOptional, IsString, IsInt, Min, Max, IsIn } from 'class-validator';
import { Transform, Type } from 'class-transformer';

export class SearchCompaniesDto {
  @IsOptional()
  @IsString()
  @Transform(({ value }) => value?.trim())
  q?: string;

  @IsOptional()
  @IsString()
  @Transform(({ value }) => value?.trim())
  industry?: string;

  @IsOptional()
  @IsString()
  @Transform(({ value }) => value?.trim())
  location?: string;

  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(1)
  page: number = 1;

  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(1)
  @Max(100)
  limit: number = 10;

  @IsOptional()
  @IsString()
  @IsIn(['id', 'name', 'createdAt', 'industry', 'location'])
  sortBy: string = 'id';

  @IsOptional()
  @IsIn(['ASC', 'DESC'])
  @Transform(({ value }) => value?.toUpperCase())
  sortOrder: 'ASC' | 'DESC' = 'DESC';
}