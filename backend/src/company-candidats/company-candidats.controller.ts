// src/company-candidats/company-candidats.controller.ts
import { Controller, Get, Post, Body, Patch, Param, Delete, Query, UseGuards } from '@nestjs/common';
import { CompanyCandidatsService } from './company-candidats.service';
import { CreateCompanyCandidatDto } from './dto/create-company-candidat.dto';
import { UpdateCompanyCandidatDto } from './dto/update-company-candidat.dto';
import { AccessTokenGuard } from '../common/guards/accessToken.guard';

@Controller('company-candidats')
@UseGuards(AccessTokenGuard)
export class CompanyCandidatsController {
  constructor(private readonly companyCandidatsService: CompanyCandidatsService) {}

  @Post()
  async create(@Body() createCompanyCandidatDto: CreateCompanyCandidatDto) {
    return this.companyCandidatsService.create(createCompanyCandidatDto);
  }

  @Get()
  async findAll() {
    return this.companyCandidatsService.findAll();
  }

  @Get('company/:companyId')
  async findByCompany(@Param('companyId') companyId: string, @Query('jobId') jobId?: string) {
    return this.companyCandidatsService.findByCompany(+companyId, jobId ? +jobId : undefined);
  }

  @Get('job/:jobId')
  async findByJob(@Param('jobId') jobId: string) {
    return this.companyCandidatsService.findByJob(+jobId);
  }

  @Get(':id')
  async findOne(@Param('id') id: string) {
    return this.companyCandidatsService.findOne(+id);
  }

  @Patch(':id')
  async update(@Param('id') id: string, @Body() updateCompanyCandidatDto: UpdateCompanyCandidatDto) {
    return this.companyCandidatsService.update(+id, updateCompanyCandidatDto);
  }

  @Patch(':id/status')
  async updateStatus(@Param('id') id: string, @Body('status') status: string) {
    return this.companyCandidatsService.updateStatus(+id, status);
  }

  @Delete(':id')
  async remove(@Param('id') id: string) {
    return this.companyCandidatsService.remove(+id);
  }
}