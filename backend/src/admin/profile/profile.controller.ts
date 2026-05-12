// backend/src/admin/profile/profile.controller.ts

import { Controller, Get, Put, Post, Body, UseGuards, Res, HttpStatus } from '@nestjs/common';
import { ProfileService } from './profile.service';
import { AccessTokenGuard } from '../../common/guards/accessToken.guard';
import { RolesGuard } from '../../common/guards/roles.guard';
import { Roles } from '../../common/decorators/roles.decorator';
import { Role } from '../../common/enums/role.enum';
import { GetCurrentUser } from '../../common/decorators/getCurrentUser.decorator';
import { Response } from 'express';

@Controller('admin/profile')
@UseGuards(AccessTokenGuard, RolesGuard)
@Roles(Role.ADMIN, Role.SUPER_ADMIN)
export class ProfileController {
  constructor(private readonly profileService: ProfileService) {}

  @Get()
  async getProfile(@GetCurrentUser() user: any, @Res() response: Response) {
    console.log('📋 Profile endpoint called');
    console.log('👤 User from token:', user);
    
    try {
      if (!user || !user.id) {
        console.error('❌ No user ID found in token');
        return response.status(HttpStatus.UNAUTHORIZED).json({
          success: false,
          message: 'User not authenticated',
        });
      }
      
      const profile = await this.profileService.getProfile(user.id);
      console.log('✅ Profile fetched successfully');
      
      return response.status(HttpStatus.OK).json({
        success: true,
        data: profile,
      });
    } catch (error: any) {
      console.error('❌ Error in profile endpoint:', error.message);
      return response.status(HttpStatus.NOT_FOUND).json({
        success: false,
        message: error.message,
      });
    }
  }

  @Put()
  async updateProfile(
    @GetCurrentUser() user: any, 
    @Body() updateData: any, 
    @Res() response: Response
  ) {
    console.log('📝 Update profile called for user:', user?.id);
    
    try {
      const profile = await this.profileService.updateProfile(user.id, updateData);
      return response.status(HttpStatus.OK).json({
        success: true,
        message: 'Profile updated successfully',
        data: profile,
      });
    } catch (error: any) {
      console.error('❌ Error updating profile:', error.message);
      return response.status(HttpStatus.BAD_REQUEST).json({
        success: false,
        message: error.message,
      });
    }
  }

  @Post('change-password')
  async changePassword(
    @GetCurrentUser() user: any,
    @Body() passwordData: { currentPassword: string; newPassword: string },
    @Res() response: Response,
  ) {
    console.log('🔐 Change password called for user:', user?.id);
    
    try {
      const result = await this.profileService.updatePassword(user.id, passwordData);
      return response.status(HttpStatus.OK).json({
        success: true,
        message: result.message || 'Password updated successfully',
      });
    } catch (error: any) {
      console.error('❌ Error changing password:', error.message);
      return response.status(HttpStatus.BAD_REQUEST).json({
        success: false,
        message: error.message,
      });
    }
  }
}