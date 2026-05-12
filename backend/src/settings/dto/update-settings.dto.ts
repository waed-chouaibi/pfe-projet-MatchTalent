// src/settings/dto/update-settings.dto.ts
import { IsBoolean, IsEnum, IsOptional } from 'class-validator';
import { ProfileVisibility } from '../entities/settings.entity';

export class UpdateSettingsDto {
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