import { Controller, Get, Post, Delete, Param, Body, Query, UseGuards } from '@nestjs/common';
import { AdminCompaniesService } from './admin-companies.service';
import { AccessTokenGuard } from '../../common/guards/accessToken.guard';
import { RolesGuard } from '../../common/guards/roles.guard';
import { Roles } from '../../common/decorators/roles.decorator';
import { Role } from '../../common/enums/role.enum';

@Controller('admin/companies')
@UseGuards(AccessTokenGuard, RolesGuard)
@Roles(Role.ADMIN, Role.SUPER_ADMIN)
export class AdminCompaniesController {
  constructor(private readonly adminCompaniesService: AdminCompaniesService) {}

  @Get()
  async findAll(
    @Query('page') page: number = 1,
    @Query('limit') limit: number = 10,
    @Query('search') search?: string,
    @Query('status') status?: string,
  ) {
    return this.adminCompaniesService.findAll(page, limit, search, status);
  }

  @Get('statistics')
  async getStatistics() {
    return this.adminCompaniesService.getCompanyStatistics();
  }

  @Get(':id')
  async findOne(@Param('id') id: number) {
    return this.adminCompaniesService.findOne(id);
  }

  @Post(':id/approve')
  async approveCompany(@Param('id') id: number) {
    return this.adminCompaniesService.approveCompany(id);
  }

  @Post(':id/reject')
  async rejectCompany(@Param('id') id: number, @Body('reason') reason?: string) {
    return this.adminCompaniesService.rejectCompany(id, reason);
  }

  @Delete(':id')
  @Roles(Role.SUPER_ADMIN)
  async deleteCompany(@Param('id') id: number) {
    return this.adminCompaniesService.deleteCompany(id);
  }
}