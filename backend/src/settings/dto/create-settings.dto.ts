// src/settings/dto/create-settings.dto.ts
import { IsBoolean, IsEnum, IsOptional, IsString, IsNumber } from 'class-validator';
import { ProfileVisibility } from '../entities/settings.entity';

export class CreateSettingsDto {
    @IsNumber()
    userId!: number;

    @IsString()
    role!: string;

    @IsOptional()
    @IsBoolean()
    emailAlerts?: boolean;

    @IsOptional()
    @IsBoolean()
    pushNotifications?: boolean;

    @IsOptional()
    @IsBoolean()
    jobRecommendations?: boolean;

    @IsOptional()
    @IsBoolean()
    marketingEmails?: boolean;

    @IsOptional()
    @IsEnum(ProfileVisibility)
    profileVisibility?: ProfileVisibility;

    @IsOptional()
    @IsBoolean()
    showEmail?: boolean;

    @IsOptional()
    @IsBoolean()
    showPhone?: boolean;
}