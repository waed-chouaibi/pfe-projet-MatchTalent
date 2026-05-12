import { Controller, Get, Post, Body, Patch, Param, Delete, Query, Req, UseGuards } from '@nestjs/common';
import { RecentlyviwesService } from './recentlyviwes.service';
import { CreateRecentlyviweDto } from './dto/create-recentlyviwe.dto';
import { UpdateRecentlyviweDto } from './dto/update-recentlyviwe.dto';

@Controller('candidat/recently-viewed')
export class RecentlyviwesController {
  constructor(private readonly recentlyviwesService: RecentlyviwesService) {}

  @Post()
  async create(@Body() createRecentlyviweDto: CreateRecentlyviweDto, @Req() req) {
    const userId = req.user?.id; // If using authentication
    return this.recentlyviwesService.create(createRecentlyviweDto, userId);
  }

  @Get()
  async findAll(@Req() req) {
    const userId = req.user?.id;
    return this.recentlyviwesService.findAll(userId);
  }

  @Delete('all')
  async clearAll(@Req() req) {
    const userId = req.user?.id;
    return this.recentlyviwesService.clearAll(userId);
  }

  @Get(':id')
  async findOne(@Param('id') id: string, @Req() req) {
    const userId = req.user?.id;
    return this.recentlyviwesService.findOne(+id, userId);
  }

  @Patch(':id')
  async update(@Param('id') id: string, @Body() updateRecentlyviweDto: UpdateRecentlyviweDto, @Req() req) {
    const userId = req.user?.id;
    return this.recentlyviwesService.update(+id, updateRecentlyviweDto, userId);
  }

  @Delete(':id')
  async remove(@Param('id') id: string, @Req() req) {
    const userId = req.user?.id;
    return this.recentlyviwesService.remove(+id, userId);
  }
}