// src/auth/strategies/refreshToken.strategy.ts - COMPLETE CORRECTED VERSION

import { PassportStrategy } from "@nestjs/passport";
import { ExtractJwt, Strategy } from 'passport-jwt';
import { Request } from 'express';
import { Injectable, UnauthorizedException } from "@nestjs/common";
import { ConfigService } from '@nestjs/config';

interface JwtPayload {
  sub: number;
  id?: number;
  username?: string;
  email?: string;
  role?: string;
}

@Injectable()
export class RefreshTokenStrategy extends PassportStrategy(Strategy, 'jwt-refresh') {
  constructor(private configService: ConfigService) {
    const jwtRefreshSecret = configService.get<string>('JWT_REFRESH_SECRET');
    
    console.log('========================================');
    console.log('🔧 RefreshTokenStrategy Initialized');
    console.log('========================================');
    console.log(`📋 JWT Refresh Secret: ${jwtRefreshSecret ? '✅ Loaded' : '❌ Missing'}`);
    
    if (!jwtRefreshSecret) {
      console.error('❌ JWT_REFRESH_SECRET not found in environment variables!');
      throw new Error('JWT_REFRESH_SECRET not found');
    }
    
    super({
      jwtFromRequest: ExtractJwt.fromAuthHeaderAsBearerToken(),
      secretOrKey: jwtRefreshSecret,
      passReqToCallback: true,
      ignoreExpiration: false,
    });
    
    console.log('✅ RefreshTokenStrategy ready');
    console.log('========================================\n');
  }

  validate(req: Request, payload: JwtPayload) {
    console.log('🎯 RefreshTokenStrategy.validate() called');
    console.log('📦 Payload:', JSON.stringify(payload, null, 2));
    
    const authHeader = req.get('Authorization');
    if (!authHeader) {
      console.error('❌ No Authorization header found');
      throw new UnauthorizedException('Authorization header not found');
    }
    
    const refreshToken = authHeader.replace('Bearer', '').trim();
    
    if (!refreshToken) {
      console.error('❌ No refresh token found in Authorization header');
      throw new UnauthorizedException('Refresh token not found');
    }
    
    // Handle both 'sub' and 'id' fields
    const userId = payload.sub || payload.id;
    
    if (!userId) {
      console.error('❌ Invalid token payload - missing user ID');
      throw new UnauthorizedException('Invalid token payload');
    }
    
    // Get username from either field
    const username = payload.username || payload.email;
    
    // Normalize role
    let normalizedRole: string = payload.role?.toLowerCase() || 'admin';
    
    const roleMapping: Record<string, string> = {
      'entreprise': 'company',
      'candidat': 'candidate',
      'administrateur': 'admin',
    };
    
    if (normalizedRole && roleMapping[normalizedRole]) {
      normalizedRole = roleMapping[normalizedRole];
    }
    
    const user = {
      id: userId,
      sub: userId,
      userId: userId,
      email: username,
      username: username,
      role: normalizedRole,
      originalRole: payload.role,
      refreshToken,
    };
    
    console.log('✅ Refresh token validated for user:', user.email, 'Role:', user.role);
    
    return user;
  }
}