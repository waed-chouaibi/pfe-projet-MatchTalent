// backend/src/admin/admin.controller.ts - COMPLETE FIXED VERSION

import { Controller, Get, UseGuards } from '@nestjs/common';
import { AdminService } from './admin.service';
import { AccessTokenGuard } from '../common/guards/accessToken.guard';
import { RolesGuard } from '../common/guards/roles.guard';
import { Roles } from '../common/decorators/roles.decorator';
import { Role } from '../common/enums/role.enum';
import { Public } from '../common/decorators/public.decorator';
import { GetCurrentUser } from '@/common/decorators';

@Controller('admin')
@UseGuards(AccessTokenGuard, RolesGuard)
@Roles(Role.ADMIN, Role.SUPER_ADMIN)
export class AdminController {
  constructor(private readonly adminService: AdminService) {}

  // ✅ MAKE THIS PUBLIC for health checks
  @Public()
  @Get('health')
  async healthCheck() {
    return { status: 'ok', timestamp: new Date() };
  }
  @Get('test-auth')
async testAuth(@GetCurrentUser() user: any) {
  console.log('Test auth endpoint called, user:', user);
  return { 
    success: true, 
    user: user,
    message: 'Authentication working!' 
  };
}
}