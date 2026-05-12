// src/auth/strategies/accessToken.strategy.ts - COMPLETE CORRECTED VERSION

import { Injectable, UnauthorizedException } from '@nestjs/common';
import { PassportStrategy } from '@nestjs/passport';
import { ExtractJwt, Strategy } from 'passport-jwt';
import { ConfigService } from '@nestjs/config';

export interface JwtPayload {
  sub: number;
  id?: number;
  username?: string;
  email?: string;
  role?: string;
}

@Injectable()
export class AccessTokenStrategy extends PassportStrategy(Strategy, 'jwt') {
  constructor(private configService: ConfigService) {
    const jwtAccessSecret = configService.get<string>('JWT_ACCESS_SECRET');
    
    console.log('========================================');
    console.log('🔧 AccessTokenStrategy Initialized');
    console.log('========================================');
    console.log(`📋 JWT Access Secret: ${jwtAccessSecret ? '✅ Loaded' : '❌ Missing'}`);
    
    if (!jwtAccessSecret) {
      console.error('❌ JWT_ACCESS_SECRET not found in environment variables!');
      throw new Error('JWT_ACCESS_SECRET not found');
    }
    
    super({
      jwtFromRequest: ExtractJwt.fromAuthHeaderAsBearerToken(),
      secretOrKey: jwtAccessSecret,
      ignoreExpiration: false,
    });
    
    console.log('✅ AccessTokenStrategy ready');
    console.log('========================================\n');
  }

  validate(payload: JwtPayload) {
    console.log('🎯 AccessTokenStrategy.validate() called');
    console.log('📦 Payload:', JSON.stringify(payload, null, 2));
    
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
      'admin': 'admin',
      'company': 'company',
      'candidate': 'candidate',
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
    };
    
    console.log('✅ User validated:', {
      id: user.id,
      email: user.email,
      role: user.role,
    });
    
    return user;
  }
}