// src/common/guards/roles.guard.ts - COMPLETE CORRECTED VERSION
import { Injectable, CanActivate, ExecutionContext, ForbiddenException } from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import { ROLES_KEY } from '../decorators/roles.decorator';

@Injectable()
export class RolesGuard implements CanActivate {
  constructor(private reflector: Reflector) {}

  canActivate(context: ExecutionContext): boolean {
    const requiredRoles = this.reflector.getAllAndOverride<string[]>(ROLES_KEY, [
      context.getHandler(),
      context.getClass(),
    ]);
    
    console.log('========================================');
    console.log('🛡️ RolesGuard.canActivate()');
    console.log('========================================');
    console.log(`📋 Required roles: ${requiredRoles?.join(', ') || 'None'}`);
    
    if (!requiredRoles || requiredRoles.length === 0) {
      console.log('📋 No roles required - access granted');
      console.log('========================================\n');
      return true;
    }
    
    const { user } = context.switchToHttp().getRequest();
    
    if (!user) {
      console.error('❌ RolesGuard: No user found in request');
      console.log('========================================\n');
      throw new ForbiddenException('User not found in request');
    }
    
    // Get user role and normalize it
    let userRole = user.role?.toLowerCase() || '';
    
    // Role mapping for consistency
    const roleMapping: Record<string, string> = {
      'entreprise': 'company',
      'candidat': 'candidate',
      'administrateur': 'admin',
      'admin': 'admin',
      'company': 'company',
      'candidate': 'candidate',
    };
    
    const originalRole = userRole;
    if (roleMapping[userRole]) {
      userRole = roleMapping[userRole];
    }
    
    console.log('🔒 RolesGuard Debug:', {
      userRole,
      requiredRoles,
      originalUserRole: user.role,
      userEmail: user.email,
    });
    
    // Check if user has any of the required roles
    const hasRequiredRole = requiredRoles.some(role => 
      role.toLowerCase() === userRole
    );
    
    if (!hasRequiredRole) {
      console.error(`❌ RolesGuard: Access denied. Required: ${requiredRoles.join(', ')}, User: ${userRole} (original: ${originalRole})`);
      console.log('========================================\n');
      throw new ForbiddenException(
        `Insufficient permissions. Required roles: ${requiredRoles.join(', ')}, User role: ${userRole}`
      );
    }
    
    console.log(`✅ RolesGuard: Access granted for role: ${userRole}`);
    console.log('========================================\n');
    return true;
  }
}

