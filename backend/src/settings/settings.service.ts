// src/settings/settings.service.ts
import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Settings, ProfileVisibility } from './entities/settings.entity';
import { UpdateSettingsDto } from './dto/update-settings.dto';

@Injectable()
export class SettingsService {
    constructor(
        @InjectRepository(Settings)
        private settingsRepository: Repository<Settings>,
    ) {}

    async createSettings(userId: number, role: string): Promise<Settings> {
        console.log('📝 Creating settings for user:', userId);
        
        // ✅ Create a new Settings instance, not using create() with object
        const settings = new Settings();
        settings.userId = userId;
        settings.role = role;
        settings.emailAlerts = true;
        settings.pushNotifications = true;
        settings.jobRecommendations = true;
        settings.marketingEmails = false;
        settings.profileVisibility = ProfileVisibility.PUBLIC;
        settings.showEmail = true;
        settings.showPhone = false;
        
        return await this.settingsRepository.save(settings);
    }

    async getSettingsByUserId(userId: number): Promise<Settings> {
        console.log('📝 Finding settings for user:', userId);
        const settings = await this.settingsRepository.findOne({
            where: { userId },
        });

        if (!settings) {
            console.log('⚠️ Settings not found for user:', userId);
            throw new NotFoundException(`Settings for user ${userId} not found`);
        }

        console.log('✅ Settings found:', settings);
        return settings;
    }

    async updateSettings(userId: number, updateDto: UpdateSettingsDto): Promise<Settings> {
        const settings = await this.getSettingsByUserId(userId);
        
        // ✅ Update only provided fields
        if (updateDto.emailAlerts !== undefined) settings.emailAlerts = updateDto.emailAlerts;
        if (updateDto.pushNotifications !== undefined) settings.pushNotifications = updateDto.pushNotifications;
        if (updateDto.jobRecommendations !== undefined) settings.jobRecommendations = updateDto.jobRecommendations;
        if (updateDto.marketingEmails !== undefined) settings.marketingEmails = updateDto.marketingEmails;
        if (updateDto.profileVisibility !== undefined) settings.profileVisibility = updateDto.profileVisibility;
        if (updateDto.showEmail !== undefined) settings.showEmail = updateDto.showEmail;
        if (updateDto.showPhone !== undefined) settings.showPhone = updateDto.showPhone;
        
        return await this.settingsRepository.save(settings);
    }

    async getSettingsResponse(userId: number): Promise<any> {
        const settings = await this.getSettingsByUserId(userId);
        
        return {
            success: true,
            data: {
                notifications: {
                    emailAlerts: settings.emailAlerts,
                    pushNotifications: settings.pushNotifications,
                    jobRecommendations: settings.jobRecommendations,
                    marketingEmails: settings.marketingEmails,
                },
                privacy: {
                    profileVisibility: settings.profileVisibility,
                    showEmail: settings.showEmail,
                    showPhone: settings.showPhone,
                },
            },
        };
    }
}