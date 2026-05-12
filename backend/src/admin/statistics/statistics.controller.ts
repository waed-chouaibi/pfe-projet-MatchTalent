// backend/src/admin/statistics/statistics.controller.ts

import { Controller, Get, UseGuards } from '@nestjs/common';
import { StatisticsService } from './statistics.service';
import { AccessTokenGuard } from '../../common/guards/accessToken.guard';
import { RolesGuard } from '../../common/guards/roles.guard';
import { Roles } from '../../common/decorators/roles.decorator';
import { Role } from '../../common/enums/role.enum';

@Controller('admin/statistics')
@UseGuards(AccessTokenGuard, RolesGuard)
@Roles(Role.ADMIN, Role.SUPER_ADMIN)
export class StatisticsController {
  constructor(private readonly statisticsService: StatisticsService) {}

  @Get('overview')
  async getOverview() {
    return this.statisticsService.getOverview();
  }

  @Get('users')
  async getUserStats() {
    return this.statisticsService.getUserStats();
  }

  @Get('jobs')
  async getJobStats() {
    return this.statisticsService.getJobStats();
  }

  @Get('applications')
  async getApplicationStats() {
    return this.statisticsService.getApplicationStats();
  }
}