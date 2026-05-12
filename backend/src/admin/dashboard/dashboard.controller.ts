import { Controller, Get, Query, UseGuards } from '@nestjs/common';
import { DashboardService, UserGrowthData } from './dashboard.service';
import { AccessTokenGuard } from '../../common/guards/accessToken.guard';
import { RolesGuard } from '../../common/guards/roles.guard';
import { Roles } from '../../common/decorators/roles.decorator';
import { Role } from '../../common/enums/role.enum';
import { GetCurrentUser } from '../../common/decorators/getCurrentUser.decorator';

@Controller('admin/dashboard')
@UseGuards(AccessTokenGuard, RolesGuard)
@Roles(Role.ADMIN, Role.SUPER_ADMIN)
export class DashboardController {
  constructor(private readonly dashboardService: DashboardService) {}

  @Get('stats')
  async getDashboardStats(@GetCurrentUser() user: any) {
    console.log('📊 Dashboard stats requested by:', user?.email || user?.username);
    return this.dashboardService.getDashboardStats();
  }

  @Get('user-growth')
  async getUserGrowth(
    @Query('period') period: 'day' | 'week' | 'month' | 'year' = 'month',
    @GetCurrentUser() user: any
  ): Promise<UserGrowthData[]> {
    console.log('📈 User growth requested by:', user?.email || user?.username);
    return this.dashboardService.getUserGrowthStats(period);
  }
}

