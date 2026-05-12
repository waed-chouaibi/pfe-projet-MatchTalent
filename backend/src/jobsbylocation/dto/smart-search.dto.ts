// src/jobsbylocation/dto/smart-search.dto.ts
import { IsOptional, IsString, IsNumber, Min, Max, IsIn, IsLatitude, IsLongitude } from 'class-validator';
import { Type } from 'class-transformer';

export class SmartSearchDto {
    @IsOptional()
    @IsString()
    search?: string;

    @IsOptional()
    @IsLatitude()
    @Type(() => Number)
    lat?: number;

    @IsOptional()
    @IsLongitude()
    @Type(() => Number)
    lng?: number;

    @IsOptional()
    @Type(() => Number)
    @IsNumber()
    @Min(1)
    @Max(500)
    radius?: number = 50;

    @IsOptional()
    @IsString()
    city?: string;

    @IsOptional()
    @IsString()
    country?: string;

    @IsOptional()
    @Type(() => Number)
    @IsNumber()
    @Min(1)
    page?: number = 1;

    @IsOptional()
    @Type(() => Number)
    @IsNumber()
    @Min(1)
    @Max(100)
    limit?: number = 20;

    @IsOptional()
    @IsString()
    @IsIn(['distance', 'match_score', 'salary_desc', 'salary_asc', 'date'])
    sortBy?: string = 'distance';
}