import { Controller, Get, Post, Delete, Param, Body, Query, UseGuards } from '@nestjs/common';
import { AdminUsersService } from './admin-users.service';
import { AccessTokenGuard } from '../../common/guards/accessToken.guard';
import { RolesGuard } from '../../common/guards/roles.guard';
import { Roles } from '../../common/decorators/roles.decorator';
import { Role } from '../../common/enums/role.enum';

@Controller('admin/users')
@UseGuards(AccessTokenGuard, RolesGuard)
@Roles(Role.ADMIN, Role.SUPER_ADMIN)
export class AdminUsersController {
  constructor(private readonly adminUsersService: AdminUsersService) {}

  @Get()
  async findAll(
    @Query('page') page: number = 1,
    @Query('limit') limit: number = 10,
    @Query('search') search?: string,
    @Query('role') role?: string,
  ) {
    return this.adminUsersService.findAll(page, limit, search, role);
  }

  @Get('statistics')
  async getStatistics() {
    return this.adminUsersService.getUserStatistics();
  }

  @Get(':id')
  async findOne(@Param('id') id: number) {
    return this.adminUsersService.findOne(id);
  }

  @Post(':id/block')
  async blockUser(@Param('id') id: number, @Body('reason') reason?: string) {
    return this.adminUsersService.blockUser(id, reason);
  }

  @Post(':id/unblock')
  async unblockUser(@Param('id') id: number) {
    return this.adminUsersService.unblockUser(id);
  }

  @Delete(':id')
  async deleteUser(@Param('id') id: number) {
    return this.adminUsersService.deleteUser(id);
  }
}