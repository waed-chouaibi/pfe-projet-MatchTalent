// src/profile/profile.controller.ts
import { Controller, Get, Put, Body, UseGuards, Res, HttpStatus } from '@nestjs/common';
import { ProfileService } from './profile.service';
import { AccessTokenGuard } from '../common/guards/accessToken.guard';
import { CurrentUser } from '../common/decorators/current-user.decorator';
import { UpdateCandidateProfileDto } from './dto/update-candidate-profile.dto';
import { UpdateCompanyProfileDto } from './dto/update-company-profile.dto';
import { Response } from 'express';

interface UserPayload {
  sub: number;
  email: string;
  role: string;
}

@Controller('profile')
@UseGuards(AccessTokenGuard)
export class ProfileController {
  constructor(private readonly profileService: ProfileService) {}

  @Get('me')
  async getMyProfile(@CurrentUser() user: UserPayload, @Res() response: Response) {
    try {
      const profile = await this.profileService.getProfile(user.sub, user.role);
      return response.status(HttpStatus.OK).json({
        success: true,
        data: profile,
      });
    } catch (error: any) {
      return response.status(error.status || HttpStatus.INTERNAL_SERVER_ERROR).json({
        success: false,
        message: error.message,
      });
    }
  }

  @Put('update')
  async updateProfile(
    @CurrentUser() user: UserPayload,
    @Body() updateDto: any,
    @Res() response: Response,
  ) {
    try {
      let result;
      if (user.role === 'candidate' || user.role === 'candidat') {
        result = await this.profileService.updateCandidateProfile(user.sub, updateDto);
      } else {
        result = await this.profileService.updateCompanyProfile(user.sub, updateDto);
      }
      return response.status(HttpStatus.OK).json({
        success: true,
        message: 'Profile updated successfully',
        data: result,
      });
    } catch (error: any) {
      return response.status(error.status || HttpStatus.BAD_REQUEST).json({
        success: false,
        message: error.message,
      });
    }
  }
}