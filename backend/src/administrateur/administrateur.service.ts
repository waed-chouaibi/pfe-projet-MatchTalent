// src/administrateur/administrateur.service.ts - COMPLETE CORRECTED VERSION

import { Injectable, NotFoundException, BadRequestException, UnauthorizedException, ForbiddenException, ConflictException } from '@nestjs/common';
import { CreateAdministrateurDto } from './dto/create-administrateur.dto';
import { UpdateAdministrateurDto } from './dto/update-administrateur.dto';
import { LoginAdministrateurDto } from './dto/login-administrateur.dto';
import { InjectRepository } from '@nestjs/typeorm';
import { Administrateur } from './entities/administrateur.entity';
import { DeepPartial, Repository } from 'typeorm';
import * as bcrypt from 'bcryptjs';
import { JwtService } from '@nestjs/jwt';

@Injectable()
export class AdministrateurService {
  constructor(
    @InjectRepository(Administrateur) private administrateurRepository: Repository<Administrateur>,
    private jwtService: JwtService
  ) {}

  async create(createAdministrateurDto: CreateAdministrateurDto): Promise<Administrateur> {
    console.log('📝 Creating new admin:', createAdministrateurDto.email);
    
    const existingAdmin = await this.administrateurRepository
      .createQueryBuilder('admin')
      .where('LOWER(admin.email) = LOWER(:email)', { email: createAdministrateurDto.email })
      .getOne();
    
    if (existingAdmin) {
      throw new ConflictException('Admin with this email already exists');
    }
    
    const saltRounds = 10;
    const hashedPassword = await bcrypt.hash(createAdministrateurDto.password, saltRounds);
    console.log('🔑 Password hashed successfully');
    
    const newAdministrateur = this.administrateurRepository.create({
      ...createAdministrateurDto as DeepPartial<Administrateur>,
      password: hashedPassword,
    });
    
    const saved = await this.administrateurRepository.save(newAdministrateur);
    console.log('✅ Admin created successfully, ID:', saved.id);
    
    return saved;
  }

  async findAll(): Promise<Administrateur[]> {
    const users = await this.administrateurRepository.find();
    if (users.length === 0) {
      throw new NotFoundException("No administrators found");
    }
    return users;
  }

  async findOne(id: number): Promise<Administrateur> {
    const user = await this.administrateurRepository.findOneBy({ id });
    if (!user) {
      throw new NotFoundException(`Administrator with ID ${id} not found`);
    }
    return user;
  }

  async findByEmail(email: string): Promise<Administrateur | null> {
    const user = await this.administrateurRepository
      .createQueryBuilder('admin')
      .where('LOWER(admin.email) = LOWER(:email)', { email })
      .getOne();
    
    return user;
  }

  async update(id: number, updateAdministrateurDto: UpdateAdministrateurDto): Promise<Administrateur> {
    if (updateAdministrateurDto.password) {
      updateAdministrateurDto.password = await bcrypt.hash(updateAdministrateurDto.password, 10);
    }
    
    const updateuser = await this.administrateurRepository.preload({
      ...updateAdministrateurDto as DeepPartial<Administrateur>,
      id
    });
    if (!updateuser) {
      throw new NotFoundException(`Cannot update administrator #${id}`);
    }
    return this.administrateurRepository.save(updateuser);
  }

  async remove(id: number) {
    const user = await this.administrateurRepository.findOneBy({ id });
    if (!user) {
      throw new NotFoundException(`Administrator #${id} not found`);
    }
    await this.administrateurRepository.delete(id);
    return { id, deleted: true };
  }

  async updateToken(id: number, token: string | null) {
    const result = await this.administrateurRepository.update(id, {
      refreshToken: token,
    });
    if (result.affected === 0) {
      throw new NotFoundException(`Administrator #${id} not found`);
    }
    return this.administrateurRepository.findOne({ where: { id } });
  }

  async updatePassword(userId: number, oldPassword: string, newPassword: string) {
    const user = await this.administrateurRepository.findOneBy({ id: userId });
    if (!user) {
      throw new NotFoundException('Administrator not found');
    }
    
    const matching = await bcrypt.compare(oldPassword, user.password);
    if (!matching) {
      throw new BadRequestException('Current password is incorrect');
    }
    
    if (oldPassword === newPassword) {
      throw new BadRequestException('New password must be different from current password');
    }
    
    user.password = await bcrypt.hash(newPassword, 10);
    await this.administrateurRepository.save(user);
    
    return {
      success: true,
      message: 'Password updated successfully',
    };
  }

  async login(loginDto: LoginAdministrateurDto) {
    console.log('========================================');
    console.log('🔐 LOGIN SERVICE STARTED');
    console.log('========================================');
    
    const email = loginDto.email;
    const password = (loginDto as any).password || (loginDto as any).motDePasse;
    
    console.log('📧 Email:', email);
    
    if (!email || !password) {
      console.log('❌ Missing email or password');
      throw new UnauthorizedException('Email and password are required');
    }
    
    const user = await this.administrateurRepository
      .createQueryBuilder('admin')
      .where('LOWER(admin.email) = LOWER(:email)', { email })
      .getOne();
    
    console.log('📊 User found in database:', !!user);
    
    if (!user) {
      console.log('❌ User not found with email:', email);
      throw new UnauthorizedException('Invalid email or password');
    }
    
    console.log('📋 User ID:', user.id);
    
    const isPasswordValid = await bcrypt.compare(password, user.password);
    
    console.log('✅ Password valid:', isPasswordValid);
    
    if (!isPasswordValid) {
      console.log('❌ Password mismatch for user:', email);
      throw new UnauthorizedException('Invalid email or password');
    }
    
    // ✅ FIXED: Include ALL required fields in payload
    const payload = { 
      sub: user.id,
      id: user.id, 
      email: user.email,
      username: user.email,  // ✅ CRITICAL: Add username field
      role: 'administrateur' 
    };
    
    console.log('📦 Token payload:', payload);
    
    const accessToken = this.jwtService.sign(payload, {
      secret: process.env.JWT_ACCESS_SECRET,
      expiresIn: '15m'
    });
    
    const refreshToken = this.jwtService.sign(payload, {
      secret: process.env.JWT_REFRESH_SECRET,
      expiresIn: '7d'
    });
    
    console.log('✅ Tokens generated');
    
    await this.updateToken(user.id, refreshToken);
    
    const { password: _, refreshToken: __, ...userWithoutSensitive } = user;
    
    const response = {
      success: true,
      accessToken: accessToken,
      refreshToken: refreshToken,
      user: {
        id: userWithoutSensitive.id,
        email: userWithoutSensitive.email,
        nom: userWithoutSensitive.nom,
        prenom: userWithoutSensitive.prenom,
        role: 'administrateur'
      }
    };
    
    console.log('✅ Login successful for:', email);
    console.log('========================================\n');
    
    return response;
  }

  async generateTokens(user: Administrateur) {
    // ✅ FIXED: Include ALL required fields in payload
    const payload = { 
      sub: user.id,
      id: user.id, 
      email: user.email,
      username: user.email,  // ✅ CRITICAL: Add username field
      role: 'administrateur' 
    };
    
    const [accessToken, refreshToken] = await Promise.all([
      this.jwtService.signAsync(payload, {
        secret: process.env.JWT_ACCESS_SECRET,
        expiresIn: '15m'
      }),
      this.jwtService.signAsync(payload, {
        secret: process.env.JWT_REFRESH_SECRET,
        expiresIn: '7d'
      })
    ]);
    
    return {
      accessToken,
      refreshToken
    };
  }

  async refreshTokens(refreshToken: string) {
    let payload: any;
    try {
      payload = await this.jwtService.verifyAsync(refreshToken, {
        secret: process.env.JWT_REFRESH_SECRET
      });
    } catch (error) {
      throw new ForbiddenException('Invalid refresh token');
    }
    
    const userId = payload.sub || payload.id;
    
    const user = await this.administrateurRepository.findOne({
      where: { 
        id: userId,
        refreshToken: refreshToken
      }
    });
    
    if (!user) {
      throw new ForbiddenException('Access denied');
    }
    
    const tokens = await this.generateTokens(user);
    await this.updateToken(user.id, tokens.refreshToken);
    
    return tokens;
  }
  
  async saveUser(user: Administrateur): Promise<Administrateur> {
    return this.administrateurRepository.save(user);
  }
}