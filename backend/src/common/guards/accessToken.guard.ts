import { Injectable, ExecutionContext, UnauthorizedException } from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import { AuthGuard } from '@nestjs/passport';
import { IS_PUBLIC_KEY } from '../decorators/public.decorator';

@Injectable()
export class AccessTokenGuard extends AuthGuard('jwt') {
  constructor(private reflector: Reflector) {
    super();
    console.log('🔧 AccessTokenGuard Initialized');
  }

  async canActivate(context: ExecutionContext): Promise<boolean> {
    const request = context.switchToHttp().getRequest();
    const authHeader = request.headers.authorization;
    
    console.log('========================================');
    console.log('🔒 AccessTokenGuard.canActivate()');
    console.log('========================================');
    console.log(`📋 URL: ${request.method} ${request.url}`);
    console.log(`📋 Authorization header: ${authHeader ? '✅ Present' : '❌ Missing'}`);
    
    if (authHeader) {
      const token = authHeader.replace('Bearer ', '');
      console.log(`🔑 Token preview: ${token.substring(0, 30)}...`);
      console.log(`🔑 Token length: ${token.length}`);
    }
    
    // Check if route is marked as public
    const isPublic = this.reflector.getAllAndOverride<boolean>(IS_PUBLIC_KEY, [
      context.getHandler(),
      context.getClass(),
    ]);
    
    console.log(`📋 Is public route: ${isPublic ? '✅ YES' : '❌ NO'}`);
    
    // If route is public, skip authentication
    if (isPublic) {
      console.log('📋 Public route - skipping authentication');
      console.log('========================================\n');
      return true;
    }
    
    // For protected routes, require authentication
    console.log('🔒 Protected route - requiring authentication');
    console.log('========================================\n');
    
    try {
      const canActivate = await super.canActivate(context) as boolean;
      console.log('✅ Authentication check passed');
      return canActivate;
    } catch (error: any) {
      console.error('❌ Authentication error:', error?.message || 'Unknown error');
      throw new UnauthorizedException('Authentication failed: ' + error?.message);
    }
  }

  handleRequest(err: any, user: any, info: any) {
    console.log('========================================');
    console.log('🔍 AccessTokenGuard.handleRequest()');
    console.log('========================================');
    console.log(`📋 Error: ${err?.message || 'None'}`);
    console.log(`📋 User: ${user ? '✅ Present' : '❌ Missing'}`);
    console.log(`📋 Info: ${info?.message || 'None'}`);
    
    if (err || !user) {
      let message = 'Invalid or expired token';
      if (info?.message === 'No auth token') message = 'No token provided - please login';
      if (info?.message === 'jwt expired') message = 'Token expired - please login again';
      if (info?.message === 'invalid signature') message = 'Invalid token signature';
      if (info?.message === 'jwt malformed') message = 'Invalid token format';
      if (info?.message === 'jwt must be provided') message = 'No token provided';
      
      console.error(`❌ Auth failed: ${message}`);
      console.log('========================================\n');
      throw err || new UnauthorizedException(message);
    }
    
    console.log(`✅ Auth success: ${user.email || user.username} (ID: ${user.id || user.sub}, Role: ${user.role})`);
    console.log('========================================\n');
    return user;
  }
}

