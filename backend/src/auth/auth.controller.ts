// src/auth/auth.controller.ts - COMPLETE CORRECTED VERSION
import { Controller, Get, Post, Body, Param, Req, UseGuards, HttpCode, HttpStatus, Res, Patch } from '@nestjs/common';
import { AuthService } from './auth.service';
import { AuthDto, ForgotPasswordDto, ResetPasswordDto } from './dto/auth.dto';
import { RefreshTokenGuard } from '../common/guards/refreshToken.guard';
import { AccessTokenGuard } from '../common/guards/accessToken.guard';
import { Public } from '../common/decorators/public.decorator';
import { Request, Response } from 'express';

interface UserPayload {
  sub: number;
  username: string;
  refreshToken?: string;
}

interface CustomRequest extends Request {
  user: UserPayload;
}

@Controller('auth')
export class AuthController {
  constructor(private readonly authService: AuthService) {}

  @Public()
  @Post('entreprise')
  @HttpCode(HttpStatus.CREATED)
  async registerCompany(@Body() registerData: any, @Res() response: Response) {
    try {
      console.log('📝 Registering company:', registerData.email);
      const result = await this.authService.registerCompany(registerData);
      return response.status(HttpStatus.CREATED).json(result);
    } catch (error: any) {
      console.error('❌ Company registration error:', error.message);
      return response.status(error.status || HttpStatus.BAD_REQUEST).json({
        success: false,
        message: error.message,
      });
    }
  }

  @Public()
  @Post('signin')
  @HttpCode(HttpStatus.OK)
  async signin(@Body() data: AuthDto, @Res() response: Response) {
    try {
      console.log('🔐 Login attempt for:', data.email);
      
      const result = await this.authService.signIn(data);
      
      console.log('✅ Login successful, role:', result.data?.user?.role);
      
      return response.status(HttpStatus.OK).json(result);
    } catch (error: any) {
      console.error('❌ Login error:', error.message);
      return response.status(error.status || HttpStatus.INTERNAL_SERVER_ERROR).json({
        success: false,
        message: error.message,
      });
    }
  }

  @Public()
  @Post('forgetpassword')
  @HttpCode(HttpStatus.OK)
  async forgetPassword(@Body() data: ForgotPasswordDto, @Res() response: Response) {
    try {
      if (!data.email) {
        throw new Error('Email is required');
      }
      const result = await this.authService.forgotPassword(data.email);
      return response.status(HttpStatus.OK).json(result);
    } catch (error: any) {
      return response.status(error.status || HttpStatus.BAD_REQUEST).json({
        success: false,
        message: error.message,
      });
    }
  }

  @Public()
  @Post('reset/:token')
  @HttpCode(HttpStatus.OK)
  async resetPassword(
    @Body() data: ResetPasswordDto, 
    @Param('token') token: string, 
    @Res() response: Response
  ) {
    try {
      if (!data.password) {
        throw new Error('Password is required');
      }
      if (!token) {
        throw new Error('Token is required');
      }
      const result = await this.authService.resetPassword(token, data.password);
      return response.status(HttpStatus.OK).json(result);
    } catch (error: any) {
      return response.status(error.status || HttpStatus.BAD_REQUEST).json({
        success: false,
        message: error.message,
      });
    }
  }

  @Public()
  @Patch('fix-company-role')
  @HttpCode(HttpStatus.OK)
  async fixCompanyRole(@Body() body: { email: string }, @Res() response: Response) {
    try {
      if (!body.email) {
        throw new Error('Email is required');
      }
      
      const result = await this.authService.fixCompanyRole(body.email);
      return response.status(HttpStatus.OK).json({
        success: true,
        message: `Role fixed to company for ${body.email}`,
        data: result
      });
    } catch (error: any) {
      return response.status(error.status || HttpStatus.BAD_REQUEST).json({
        success: false,
        message: error.message,
      });
    }
  }

  @UseGuards(AccessTokenGuard)
  @Get('me')
  @HttpCode(HttpStatus.OK)
  async getCurrentUser(@Req() req: CustomRequest, @Res() response: Response) {
    try {
      const userData = await this.authService.getCurrentUser(req.user.sub);
      return response.status(HttpStatus.OK).json(userData);
    } catch (error: any) {
      return response.status(error.status || HttpStatus.INTERNAL_SERVER_ERROR).json({
        success: false,
        message: error.message,
      });
    }
  }

  @UseGuards(RefreshTokenGuard)
  @Post('logout')
  @HttpCode(HttpStatus.OK)
  async logout(@Req() req: CustomRequest, @Res() response: Response) {
    try {
      const result = await this.authService.logout(req.user.sub);
      return response.status(HttpStatus.OK).json(result);
    } catch (error: any) {
      return response.status(error.status || HttpStatus.INTERNAL_SERVER_ERROR).json({
        success: false,
        message: error.message,
      });
    }
  }

  @UseGuards(RefreshTokenGuard)
  @Post('refresh')
  @HttpCode(HttpStatus.OK)
  async refreshTokens(@Req() req: CustomRequest, @Res() response: Response) {
    try {
      const userId = req.user.sub;
      const refreshToken = req.user.refreshToken;
      
      if (!refreshToken) {
        throw new Error('Refresh token not found');
      }
      
      const tokens = await this.authService.refreshTokens(userId, refreshToken);
      return response.status(HttpStatus.OK).json({
        success: true,
        data: tokens,
      });
    } catch (error: any) {
      return response.status(error.status || HttpStatus.UNAUTHORIZED).json({
        success: false,
        message: error.message,
      });
    }
  }
}