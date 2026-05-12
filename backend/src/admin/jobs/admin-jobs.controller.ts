// backend/src/admin/jobs/admin-jobs.controller.ts - COMPLETE VERSION

import { Controller, Get, Post, Delete, Param, Body, Query, UseGuards } from '@nestjs/common';
import { AdminJobsService } from './admin-jobs.service';
import { AccessTokenGuard } from '../../common/guards/accessToken.guard';
import { RolesGuard } from '../../common/guards/roles.guard';
import { Roles } from '../../common/decorators/roles.decorator';
import { Role } from '../../common/enums/role.enum';

@Controller('admin/jobs')
@UseGuards(AccessTokenGuard, RolesGuard)
@Roles(Role.ADMIN, Role.SUPER_ADMIN)
export class AdminJobsController {
  constructor(private readonly adminJobsService: AdminJobsService) {}

  @Get()
  async findAll(
    @Query('page') page: number = 1,
    @Query('limit') limit: number = 10,
    @Query('search') search?: string,
    @Query('status') status?: string,
  ) {
    return this.adminJobsService.findAll(page, limit, search, status);
  }

  @Get('statistics')
  async getStatistics() {
    return this.adminJobsService.getStatistics();
  }

  @Get(':id')
  async findOne(@Param('id') id: number) {
    return this.adminJobsService.findOne(id);
  }

  @Post(':id/approve')
  async approve(@Param('id') id: number) {
    return this.adminJobsService.approve(id);
  }

  @Post(':id/reject')
  async reject(@Param('id') id: number, @Body('reason') reason?: string) {
    return this.adminJobsService.reject(id, reason);
  }

  @Delete(':id')
  @Roles(Role.SUPER_ADMIN)
  async delete(@Param('id') id: number) {
    return this.adminJobsService.delete(id);
  }
}