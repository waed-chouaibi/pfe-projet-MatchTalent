// src/common/guards/refreshToken.guard.ts - COMPLETE CORRECTED VERSION
import { Injectable } from '@nestjs/common';
import { AuthGuard } from '@nestjs/passport';

@Injectable()
export class RefreshTokenGuard extends AuthGuard('jwt-refresh') {
  constructor() {
    super();
    console.log('🔧 RefreshTokenGuard Initialized');
  }
}

