import { Controller, Get, Patch, Body, UseGuards, Req, Res, HttpStatus } from '@nestjs/common';
import { SettingsService } from './settings.service';
import { UpdateSettingsDto } from './dto/update-settings.dto';
import { AccessTokenGuard } from '../common/guards/accessToken.guard';
import { Response } from 'express';

interface CustomRequest extends Request {
  user: {
    sub: number;
    email: string;
    role: string;
  };
}

@Controller('settings')
@UseGuards(AccessTokenGuard)
export class SettingsController {
  constructor(private readonly settingsService: SettingsService) {
    console.log('📝 SettingsController initialized');
  }

  @Get('me')
  async getMySettings(@Req() req: CustomRequest, @Res() response: Response) {
    console.log('========================================');
    console.log('📝 SettingsController.getMySettings()');
    console.log('========================================');
    console.log('📋 Request user:', req.user);
    
    try {
      const userId = req.user?.sub;
      
      if (!userId) {
        console.error('❌ User ID not found');
        return response.status(HttpStatus.UNAUTHORIZED).json({
          success: false,
          message: 'User not authenticated',
        });
      }
      
      console.log(`📝 Getting settings for user: ${userId}`);
      const result = await this.settingsService.getSettingsResponse(userId);
      
      console.log(`✅ Settings retrieved successfully`);
      console.log('========================================\n');
      
      return response.status(HttpStatus.OK).json(result);
    } catch (error: any) {
      console.error('❌ Error:', error.message);
      console.log('========================================\n');
      
      return response.status(HttpStatus.INTERNAL_SERVER_ERROR).json({
        success: false,
        message: error.message,
      });
    }
  }

  @Patch()
  async updateMySettings(
    @Req() req: CustomRequest,
    @Body() updateSettingsDto: UpdateSettingsDto,
    @Res() response: Response,
  ) {
    console.log('========================================');
    console.log('📝 SettingsController.updateMySettings()');
    console.log('========================================');
    
    try {
      const userId = req.user?.sub;
      
      if (!userId) {
        return response.status(HttpStatus.UNAUTHORIZED).json({
          success: false,
          message: 'User not authenticated',
        });
      }
      
      console.log(`📝 Updating settings for user: ${userId}`);
      const updatedSettings = await this.settingsService.updateSettings(userId, updateSettingsDto);
      
      console.log(`✅ Settings updated successfully`);
      console.log('========================================\n');
      
      return response.status(HttpStatus.OK).json({
        success: true,
        message: 'Settings updated successfully',
        data: {
          notifications: {
            emailAlerts: updatedSettings.emailAlerts,
            pushNotifications: updatedSettings.pushNotifications,
            jobRecommendations: updatedSettings.jobRecommendations,
            marketingEmails: updatedSettings.marketingEmails,
          },
          privacy: {
            profileVisibility: updatedSettings.profileVisibility,
            showEmail: updatedSettings.showEmail,
            showPhone: updatedSettings.showPhone,
          },
        },
      });
    } catch (error: any) {
      console.error('❌ Error:', error.message);
      console.log('========================================\n');
      
      return response.status(HttpStatus.BAD_REQUEST).json({
        success: false,
        message: error.message,
      });
    }
  }
}