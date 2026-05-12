import { IsNotEmpty, IsNumber, IsOptional, IsString, IsBoolean, Min, Max } from 'class-validator';

export class CreateRecommendationDto {
    @IsNotEmpty()
    @IsNumber()
    candidatId!: number;

    @IsNotEmpty()
    @IsNumber()
    offreId!: number;

    @IsOptional()
    @IsNumber()
    @Min(0)
    @Max(100)
    matchScore?: number;

    @IsOptional()
    @IsString()
    reason?: string;

    @IsOptional()
    @IsBoolean()
    isViewed?: boolean;

    @IsOptional()
    @IsBoolean()
    isApplied?: boolean;
}