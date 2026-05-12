// src/auth/auth.service.ts - COMPLETE CORRECTED VERSION
import {
  BadRequestException,
  ForbiddenException,
  Injectable,
  NotFoundException,
  UnauthorizedException,
  ConflictException,
  Logger,
} from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { ConfigService } from '@nestjs/config';
import * as bcrypt from 'bcryptjs';
import { UtilisateurService } from '../utilisateur/utilisateur.service';
import { AuthDto } from './dto/auth.dto';
import { MailerService } from '@nestjs-modules/mailer';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Entreprise } from '../entreprise/entities/entreprise.entity';
import { Candidat } from '../candidat/entities/candidat.entity';
import { SettingsService } from '../settings/settings.service';

@Injectable()
export class AuthService {
  private readonly logger = new Logger(AuthService.name);

  constructor(
    private userService: UtilisateurService,
    private jwtService: JwtService,
    private configService: ConfigService,
    private mailerService: MailerService,
    private settingsService: SettingsService,
    @InjectRepository(Entreprise)
    private entrepriseRepository: Repository<Entreprise>,
    @InjectRepository(Candidat)
    private candidatRepository: Repository<Candidat>,
  ) {}

  // ==================== HELPER METHODS ====================

  private async ensureSettingsExist(userId: number, role: string): Promise<void> {
    try {
      await this.settingsService.getSettingsByUserId(userId);
      this.logger.log(`✅ Settings already exist for user ${userId}`);
    } catch (error) {
      this.logger.log(`🆕 Creating missing settings for user ${userId}`);
      await this.settingsService.createSettings(userId, role);
    }
  }

  // ==================== TOKEN METHODS ====================

  async getTokens(userId: number, username: string, role: string) {
    let normalizedRole = role?.toLowerCase() || 'candidate';
    
    const roleMapping: Record<string, string> = {
      'entreprise': 'company',
      'candidat': 'candidate',
      'administrateur': 'admin',
    };
    
    if (normalizedRole && roleMapping[normalizedRole]) {
      normalizedRole = roleMapping[normalizedRole];
    }
    
    const payload = { 
      sub: userId,
      username: username,
      role: normalizedRole
    };
    
    this.logger.debug(`🔐 Generating tokens for user: ${userId}`);
    this.logger.debug(`📦 Original role: ${role} -> Normalized: ${normalizedRole}`);
    
    const [accessToken, refreshToken] = await Promise.all([
      this.jwtService.signAsync(payload, {
        secret: this.configService.get<string>('JWT_ACCESS_SECRET'),
        expiresIn: '15m',
      }),
      this.jwtService.signAsync(payload, {
        secret: this.configService.get<string>('JWT_REFRESH_SECRET'),
        expiresIn: '7d',
      }),
    ]);
    
    return { accessToken, refreshToken };
  }

  async updateRefreshToken(userId: number, refreshToken: string) {
    const hashed = await bcrypt.hash(refreshToken, 10);
    await this.userService.update(userId, { refreshToken: hashed } as any);
  }

  // ==================== REGISTRATION METHODS ====================

  async registerCompany(registerData: any) {
    try {
      this.logger.log('🚀 Registering company with email:', registerData.email);
      
      const normalizedEmail = registerData.email.toLowerCase();
      
      const existingUser = await this.userService.findByEmail(normalizedEmail);
      if (existingUser) {
        throw new ConflictException('User with this email already exists');
      }

      // Check if company name already exists in Entreprise table
      const existingCompany = await this.entrepriseRepository.findOne({
        where: { nomEntreprise: registerData.companyName }
      });
      
      if (existingCompany) {
        throw new ConflictException('Company with this name already exists');
      }

      const entrepriseData = {
        nom: registerData.lastName || registerData.nom,
        prenom: registerData.firstName || registerData.prenom,
        email: normalizedEmail,
        password: registerData.password,
        telephone: registerData.phone || registerData.telephone,
        dateInscription: new Date(),
        role: 'company',
        nomEntreprise: registerData.companyName,
        secteurActivite: registerData.industry || 'Technology',
        taille: registerData.size || '1-50 employees',
        ville: registerData.location || 'Remote',
        description: registerData.description || `${registerData.companyName} is an innovative company.`,
      };

      const entreprise = this.entrepriseRepository.create(entrepriseData);
      const saved = await this.entrepriseRepository.save(entreprise);
      const savedEntreprise = Array.isArray(saved) ? saved[0] : saved;
      
      this.logger.log('✅ Entreprise created with ID:', savedEntreprise.id);

      // Create settings
      await this.settingsService.createSettings(savedEntreprise.id, savedEntreprise.role);

      // Generate tokens
      const tokens = await this.getTokens(savedEntreprise.id, savedEntreprise.email, savedEntreprise.role);
      await this.updateRefreshToken(savedEntreprise.id, tokens.refreshToken);

      return {
        success: true,
        message: 'Company registered successfully',
        data: {
          user: {
            id: savedEntreprise.id,
            email: savedEntreprise.email,
            nom: savedEntreprise.nom,
            prenom: savedEntreprise.prenom,
            nomEntreprise: savedEntreprise.nomEntreprise,
            role: 'company',
          },
          tokens,
        },
      };
    } catch (error: any) {
      this.logger.error(`Company registration error: ${error.message}`);
      throw error;
    }
  }

  async registerCandidate(registerData: any) {
    try {
      this.logger.log('🚀 Registering candidate with email:', registerData.email);
      
      const normalizedEmail = registerData.email.toLowerCase();
      
      const existingUser = await this.userService.findByEmail(normalizedEmail);
      if (existingUser) {
        throw new ConflictException('User with this email already exists');
      }

      const candidatData = {
        nom: registerData.nom,
        prenom: registerData.prenom,
        email: normalizedEmail,
        password: registerData.password,
        telephone: registerData.telephone,
        dateInscription: new Date(),
        role: 'candidate',
        ville: registerData.ville || '',
        niveauEtudes: registerData.niveauEtudes || '',
        anneeExperience: registerData.anneeExperience || 0,
        dateNaissance: registerData.dateNaissance ? new Date(registerData.dateNaissance) : null,
      };

      const candidat = this.candidatRepository.create(candidatData);
      const savedCandidat = await this.candidatRepository.save(candidat);
      
      this.logger.log('✅ Candidate created with ID:', savedCandidat.id);

      await this.settingsService.createSettings(savedCandidat.id, savedCandidat.role);

      const tokens = await this.getTokens(savedCandidat.id, savedCandidat.email, savedCandidat.role);
      await this.updateRefreshToken(savedCandidat.id, tokens.refreshToken);

      return {
        success: true,
        message: 'Candidate registered successfully',
        data: {
          user: {
            id: savedCandidat.id,
            email: savedCandidat.email,
            nom: savedCandidat.nom,
            prenom: savedCandidat.prenom,
            role: 'candidate',
          },
          tokens,
        },
      };
    } catch (error: any) {
      this.logger.error(`Candidate registration error: ${error.message}`);
      throw error;
    }
  }

  // ==================== AUTHENTICATION METHODS ====================

  async signIn(data: AuthDto) {
    try {
      if (!data.email || !data.password) {
        throw new BadRequestException('Email and password are required');
      }

      const normalizedEmail = data.email.toLowerCase();
      this.logger.log(`🔐 Login attempt for: ${normalizedEmail}`);
      
      const user = await this.userService.findByEmail(normalizedEmail);
      
      if (!user) {
        this.logger.warn(`❌ User not found: ${normalizedEmail}`);
        throw new UnauthorizedException('Invalid email or password');
      }

      this.logger.log(`✅ User found, ID: ${user.id}, Role in DB: ${user.role}`);
      
      const passwordMatches = await bcrypt.compare(data.password, user.password);
      
      if (!passwordMatches) {
        this.logger.warn(`❌ Invalid password for: ${normalizedEmail}`);
        throw new UnauthorizedException('Invalid email or password');
      }

      let resolvedRole = user.role;

      // Check if user exists in Entreprise table
      const entreprise = await this.entrepriseRepository.findOne({
        where: { email: normalizedEmail }
      });

      if (entreprise) {
        resolvedRole = 'company';
        this.logger.log(`✅ Found in Entreprise table — forcing role to 'company'`);
      }

      // Normalize role for consistency
      const roleMapping: Record<string, string> = {
        'entreprise': 'company',
        'candidat': 'candidate',
        'administrateur': 'admin',
      };
      
      if (resolvedRole && roleMapping[resolvedRole]) {
        resolvedRole = roleMapping[resolvedRole];
      }

      await this.ensureSettingsExist(user.id, resolvedRole);

      const tokens = await this.getTokens(user.id, user.email, resolvedRole);
      await this.updateRefreshToken(user.id, tokens.refreshToken);

      // Update user role in database if it's different
      if (user.role !== resolvedRole) {
        this.logger.warn(`⚠️ Role mismatch! DB has '${user.role}', fixing to '${resolvedRole}'`);
        user.role = resolvedRole;
        await this.userService.saveUser(user);
      }

      let userResponse: any = {
        id: user.id,
        email: user.email,
        nom: user.nom,
        prenom: user.prenom,
        telephone: user.telephone,
        ville: user.ville || '',
        niveauEtudes: user.niveauEtudes || '',
        anneeExperience: user.anneeExperience || 0,
        role: resolvedRole,
        dateInscription: user.dateInscription,
      };

      if (entreprise) {
        userResponse = {
          ...userResponse,
          nomEntreprise: entreprise.nomEntreprise,
          secteurActivite: entreprise.secteurActivite,
          taille: entreprise.taille,
        };
      }

      this.logger.log(`✅ Login successful for: ${normalizedEmail} with role: ${resolvedRole}`);

      return {
        success: true,
        data: {
          user: userResponse,
          tokens,
        },
      };
    } catch (error: any) {
      this.logger.error(`Login error: ${error.message}`);
      throw error;
    }
  }

  async getCurrentUser(userId: number) {
    const user = await this.userService.findOne(userId);
    if (!user) {
      throw new NotFoundException('User not found');
    }

    let resolvedRole = user.role;
    
    const entreprise = await this.entrepriseRepository.findOne({
      where: { id: userId }
    });
    
    if (entreprise) {
      resolvedRole = 'company';
    }

    const roleMapping: Record<string, string> = {
      'entreprise': 'company',
      'candidat': 'candidate',
      'administrateur': 'admin',
    };
    
    if (resolvedRole && roleMapping[resolvedRole]) {
      resolvedRole = roleMapping[resolvedRole];
    }

    let userResponse: any = {
      id: user.id,
      email: user.email,
      nom: user.nom,
      prenom: user.prenom,
      telephone: user.telephone,
      ville: user.ville || '',
      niveauEtudes: user.niveauEtudes || '',
      anneeExperience: user.anneeExperience || 0,
      role: resolvedRole,
      dateInscription: user.dateInscription,
    };

    if (entreprise) {
      userResponse = {
        ...userResponse,
        nomEntreprise: entreprise.nomEntreprise,
        secteurActivite: entreprise.secteurActivite,
        taille: entreprise.taille,
      };
    }

    return {
      success: true,
      data: userResponse,
    };
  }

  async logout(userId: number) {
    await this.userService.update(userId, { refreshToken: null } as any);
    return { success: true, message: 'Logged out successfully' };
  }

  async refreshTokens(userId: number, refreshToken: string) {
    try {
      this.logger.log(`🔄 Refreshing tokens for user ${userId}`);
      
      const user = await this.userService.findOne(userId);
      if (!user || !user.refreshToken) {
        this.logger.warn(`❌ User ${userId} not found or no refresh token`);
        throw new ForbiddenException('Access Denied');
      }

      const match = await bcrypt.compare(refreshToken, user.refreshToken);
      if (!match) {
        this.logger.warn(`❌ Invalid refresh token for user ${userId}`);
        throw new ForbiddenException('Access Denied');
      }

      let resolvedRole = user.role;
      const entreprise = await this.entrepriseRepository.findOne({
        where: { id: userId }
      });
      if (entreprise) {
        resolvedRole = 'company';
      }

      const roleMapping: Record<string, string> = {
        'entreprise': 'company',
        'candidat': 'candidate',
        'administrateur': 'admin',
      };
      
      if (resolvedRole && roleMapping[resolvedRole]) {
        resolvedRole = roleMapping[resolvedRole];
      }

      const tokens = await this.getTokens(user.id, user.email, resolvedRole);
      await this.updateRefreshToken(user.id, tokens.refreshToken);

      this.logger.log(`✅ Tokens refreshed successfully for user ${userId}`);
      
      return {
        success: true,
        data: {
          accessToken: tokens.accessToken,
          refreshToken: tokens.refreshToken,
        },
      };
    } catch (error: any) {
      this.logger.error(`Refresh token error: ${error.message}`);
      throw error;
    }
  }

  // ==================== PASSWORD RESET METHODS ====================

  async forgotPassword(email: string) {
    try {
      const normalizedEmail = email.toLowerCase();
      const user = await this.userService.findByEmail(normalizedEmail);
      if (!user) {
        throw new NotFoundException('User not found');
      }

      const token = await this.jwtService.signAsync(
        { id: user.id, email: user.email },
        {
          secret: this.configService.get<string>('JWT_ACCESS_SECRET'),
          expiresIn: '1h',
        },
      );

      await this.userService.updateToken(user.id, token);

      const frontendUrl = this.configService.get<string>('FRONTEND_URL') || 'http://localhost:5173';
      const resetUrl = `${frontendUrl}/reset-password?token=${token}`;

      await this.mailerService.sendMail({
        to: user.email,
        subject: 'Reset Your Password - TalentMatch AI',
        html: `
          <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; padding: 20px;">
            <h2 style="color: #48a3e0;">Reset Your Password</h2>
            <p>Hello ${user.prenom || user.nom || 'User'},</p>
            <p>You requested to reset your password. Click the button below to proceed:</p>
            <div style="text-align: center; margin: 30px 0;">
              <a href="${resetUrl}" style="background: linear-gradient(135deg, #48a3e0, #ff3c00); color: white; padding: 12px 24px; text-decoration: none; border-radius: 5px; display: inline-block;">
                Reset Password
              </a>
            </div>
            <p>This link will expire in 1 hour.</p>
            <p>If you didn't request this, please ignore this email.</p>
            <hr />
            <p style="color: #666; font-size: 12px;">TalentMatch AI - Find your dream job</p>
          </div>
        `,
      });

      return {
        success: true,
        message: 'Password reset email sent successfully',
      };
    } catch (error: any) {
      this.logger.error(`Forgot password error: ${error.message}`);
      throw new BadRequestException('Failed to send reset email');
    }
  }

  async resetPassword(token: string, newPassword: string) {
    try {
      const payload = await this.jwtService.verifyAsync(token, {
        secret: this.configService.get<string>('JWT_ACCESS_SECRET'),
      });
      
      const user = await this.userService.findOne(payload.id);
      if (!user) {
        throw new NotFoundException('User not found');
      }

      user.password = newPassword;
      user.refreshToken = null;

      await this.userService.saveUser(user);

      return {
        success: true,
        message: 'Password reset successfully',
      };
    } catch (error: any) {
      this.logger.error(`Reset password error: ${error.message}`);
      throw new UnauthorizedException('Invalid or expired token');
    }
  }

  async fixCompanyRole(email: string) {
    this.logger.log(`🔧 Fixing role for user: ${email}`);
    
    const normalizedEmail = email.toLowerCase();
    const user = await this.userService.findByEmail(normalizedEmail);
    
    if (!user) {
      throw new NotFoundException('User not found');
    }
    
    const oldRole = user.role;
    user.role = 'company';
    await this.userService.saveUser(user);
    
    this.logger.log(`✅ Role fixed for ${email}: ${oldRole} -> ${user.role}`);
    
    return {
      id: user.id,
      email: user.email,
      oldRole: oldRole,
      newRole: user.role
    };
  }
}