// src/administrateur/administrateur.controller.ts - COMPLETE CORRECTED VERSION

import { Controller, Get, Post, Body, Patch, Param, Delete, Res, HttpStatus, UseGuards, Put } from '@nestjs/common';
import { AdministrateurService } from './administrateur.service';
import { CreateAdministrateurDto } from './dto/create-administrateur.dto';
import { UpdateAdministrateurDto } from './dto/update-administrateur.dto';
import { LoginAdministrateurDto } from './dto/login-administrateur.dto';
import { AccessTokenGuard } from '../common/guards/accessToken.guard';
import { GetCurrentUser } from '../common/decorators/getCurrentUser.decorator';
import { Public } from '../common/decorators/public.decorator';
import { Response } from 'express';
import * as bcrypt from 'bcryptjs';

class UpdatePasswordDto {
  oldPassword!: string;
  newPassword!: string;
}

@Controller('administrateur')
export class AdministrateurController {
  constructor(private readonly administrateurService: AdministrateurService) {}

  @Public()
  @Post('login')
  async login(@Body() loginDto: LoginAdministrateurDto, @Res() response: Response) {
    console.log('========================================');
    console.log('📥 LOGIN REQUEST RECEIVED');
    console.log('========================================');
    console.log('Request body:', JSON.stringify(loginDto, null, 2));
    
    try {
      const result = await this.administrateurService.login(loginDto);
      
      console.log('✅ Login successful, sending response');
      
      // ✅ FIXED: Don't duplicate success property
      return response.status(HttpStatus.OK).json({
        ...result
      });
    } catch (error: any) {
      console.error('❌ Login failed:', error.message);
      return response.status(HttpStatus.UNAUTHORIZED).json({
        success: false,
        statusCode: 401,
        message: error.message || "Login failed"
      });
    }
  }

  @Public()
  @Post('fix-password')
  async fixAdminPassword(@Res() response: Response) {
    try {
      const email = 'admin@example.com';
      const newPassword = 'admin123';
      const hashedPassword = await bcrypt.hash(newPassword, 10);
      
      console.log('🔧 Fixing password for:', email);
      
      const admin = await this.administrateurService.findByEmail(email);
      
      if (!admin) {
        const createDto = new CreateAdministrateurDto();
        createDto.email = email;
        createDto.password = newPassword;
        createDto.nom = 'Super';
        createDto.prenom = 'Admin';
        createDto.telephone = '+21612345678';
        createDto.dateInscription = new Date();
        createDto.role = 'administrateur';
        
        const newAdmin = await this.administrateurService.create(createDto);
        
        return response.status(HttpStatus.CREATED).json({
          success: true,
          message: 'Admin created successfully!',
          email: email,
          password: newPassword
        });
      }
      
      admin.password = hashedPassword;
      await this.administrateurService.saveUser(admin);
      
      const verify = await bcrypt.compare(newPassword, admin.password);
      
      return response.status(HttpStatus.OK).json({
        success: true,
        message: 'Password fixed!',
        verification: verify ? 'PASSED' : 'FAILED',
        email: email,
        password: newPassword
      });
    } catch (error: any) {
      console.error('❌ Error fixing password:', error.message);
      return response.status(HttpStatus.INTERNAL_SERVER_ERROR).json({
        success: false,
        message: error.message
      });
    }
  }

  @Public()
  @Post('refresh')
  async refreshToken(@Body('refreshToken') refreshToken: string, @Res() response: Response) {
    try {
      const result = await this.administrateurService.refreshTokens(refreshToken);
      return response.status(HttpStatus.OK).json({
        success: true,
        ...result
      });
    } catch (error: any) {
      return response.status(HttpStatus.UNAUTHORIZED).json({
        success: false,
        message: error.message
      });
    }
  }

  @UseGuards(AccessTokenGuard)
  @Get('me')
  async getMe(@GetCurrentUser() user: any, @Res() response: Response) {
    try {
      const admin = await this.administrateurService.findOne(user.id);
      const { password, refreshToken, ...adminWithoutSensitive } = admin;
      return response.status(HttpStatus.OK).json({
        success: true,
        user: adminWithoutSensitive
      });
    } catch (error: any) {
      return response.status(HttpStatus.NOT_FOUND).json({
        success: false,
        message: error.message
      });
    }
  }

  @Public()
  @Post()
  async create(@Body() createAdministrateurDto: CreateAdministrateurDto, @Res() response: Response) {
    try {
      const newuser = await this.administrateurService.create(createAdministrateurDto);
      const { password, refreshToken, ...safeUser } = newuser;
      return response.status(HttpStatus.CREATED).json({
        success: true,
        message: "Admin created successfully",
        user: safeUser
      });
    } catch (error: any) {
      return response.status(HttpStatus.BAD_REQUEST).json({
        success: false,
        statusCode: 400,
        message: "Error creating admin: " + error.message
      });
    }
  }

  @UseGuards(AccessTokenGuard)
  @Get()
  async findAll(@Res() response: Response) {
    try {
      const users = await this.administrateurService.findAll();
      const safeUsers = users.map(u => {
        const { password, refreshToken, ...safe } = u;
        return safe;
      });
      return response.status(HttpStatus.OK).json({
        success: true,
        message: "All admins retrieved successfully",
        users: safeUsers
      });
    } catch (error: any) {
      return response.status(HttpStatus.BAD_REQUEST).json({
        success: false,
        statusCode: 400,
        message: error.message
      });
    }
  }

  @UseGuards(AccessTokenGuard)
  @Get(':id')
  async findOne(@Param('id') id: number, @Res() response: Response) {
    try {
      const user = await this.administrateurService.findOne(id);
      const { password, refreshToken, ...safeUser } = user;
      return response.status(HttpStatus.OK).json({
        success: true,
        message: "Admin retrieved successfully",
        user: safeUser
      });
    } catch (error: any) {
      return response.status(HttpStatus.BAD_REQUEST).json({
        success: false,
        statusCode: 400,
        message: error.message
      });
    }
  }

  @UseGuards(AccessTokenGuard)
  @Patch(':id')
  async update(@Param('id') id: number, @Body() updateAdministrateurDto: UpdateAdministrateurDto, @Res() response: Response) {
    try {
      const user = await this.administrateurService.update(id, updateAdministrateurDto);
      const { password, refreshToken, ...safeUser } = user;
      return response.status(HttpStatus.OK).json({
        success: true,
        message: "Admin updated successfully",
        user: safeUser
      });
    } catch (error: any) {
      return response.status(HttpStatus.BAD_REQUEST).json({
        success: false,
        statusCode: 400,
        message: error.message
      });
    }
  }

  @UseGuards(AccessTokenGuard)
  @Delete(':id')
  async remove(@Param('id') id: number, @Res() response: Response) {
    try {
      await this.administrateurService.remove(id);
      return response.status(HttpStatus.OK).json({
        success: true,
        message: "Admin removed successfully"
      });
    } catch (error: any) {
      return response.status(HttpStatus.BAD_REQUEST).json({
        success: false,
        statusCode: 400,
        message: error.message
      });
    }
  }

  @UseGuards(AccessTokenGuard)
  @Put('update-password')
  async updatePassword(
    @GetCurrentUser() user: any,
    @Body() updatePasswordDto: UpdatePasswordDto, 
    @Res() response: Response
  ) {
    try {
      await this.administrateurService.updatePassword(user.id, updatePasswordDto.oldPassword, updatePasswordDto.newPassword);
      return response.status(HttpStatus.OK).json({
        success: true,
        message: "Password updated successfully"
      });
    } catch (error: any) {
      return response.status(HttpStatus.BAD_REQUEST).json({
        success: false,
        message: error.message
      });
    }
  }

  @UseGuards(AccessTokenGuard)
  @Post('logout')
  async logout(@GetCurrentUser() user: any, @Res() response: Response) {
    try {
      await this.administrateurService.updateToken(user.id, null);
      return response.status(HttpStatus.OK).json({
        success: true,
        message: "Logged out successfully"
      });
    } catch (error: any) {
      return response.status(HttpStatus.BAD_REQUEST).json({
        success: false,
        message: error.message
      });
    }
  }
}