// src/offreemploi/offreemploi.controller.ts - COMPLETE CORRECTED VERSION
import { Controller, Get, Post, Body, Patch, Param, Delete, Res, HttpStatus, UseGuards, Query } from '@nestjs/common';
import { OffreemploiService } from './offreemploi.service';
import { CreateOffreemploiDto } from './dto/create-offreemploi.dto';
import { UpdateOffreemploiDto } from './dto/update-offreemploi.dto';
import { Public } from '../common/decorators/public.decorator';
import { Response } from 'express';

@Controller('offreemploi')
export class OffreemploiController {
  constructor(private readonly offreemploiService: OffreemploiService) {}

  @Post()
  async create(@Body() createOffreemploiDto: CreateOffreemploiDto, @Res() response: Response) {
    try {
      const newOffer = await this.offreemploiService.create(createOffreemploiDto);
      return response.status(HttpStatus.CREATED).json({
        success: true,
        message: "Offer created successfully",
        data: newOffer
      });
    } catch (error: any) {
      return response.status(HttpStatus.BAD_REQUEST).json({
        success: false,
        statusCode: 400,
        message: "Error creating offer: " + error.message
      });
    }
  }

  @Public()
  @Get()
  async findAll(
    @Res() response: Response,
    @Query('page') page?: string,
    @Query('limit') limit?: string,
    @Query('search') search?: string,
    @Query('location') location?: string,
    @Query('typeContrat') typeContrat?: string,
  ) {
    try {
      const result = await this.offreemploiService.findAll({
        page: page ? parseInt(page) : 1,
        limit: limit ? parseInt(limit) : 10,
        search,
        location,
        typeContrat,
      });
      
      return response.status(HttpStatus.OK).json({
        success: true,
        message: "All offers retrieved successfully",
        data: result.data,
        total: result.total,
        page: result.page,
        limit: result.limit,
        totalPages: Math.ceil(result.total / result.limit)
      });
    } catch (error: any) {
      return response.status(HttpStatus.BAD_REQUEST).json({
        success: false,
        statusCode: 400,
        message: "Error: data not found - " + error.message
      });
    }
  }

  // ✅ ADD THIS ENDPOINT - This is what your frontend is calling
  @Public()
  @Get('company/:companyId')
  async findByCompany(@Param('companyId') companyId: string, @Res() response: Response) {
    try {
      const jobs = await this.offreemploiService.findByCompany(+companyId);
      return response.status(HttpStatus.OK).json({
        success: true,
        message: "Jobs retrieved successfully",
        data: jobs
      });
    } catch (error: any) {
      return response.status(HttpStatus.BAD_REQUEST).json({
        success: false,
        message: error.message
      });
    }
  }

  @Public()
  @Get('search')
  async search(@Query('q') q: string, @Res() response: Response) {
    try {
      const results = await this.offreemploiService.search(q);
      return response.status(HttpStatus.OK).json({
        success: true,
        message: "Search results retrieved",
        data: results
      });
    } catch (error: any) {
      return response.status(HttpStatus.BAD_REQUEST).json({
        success: false,
        message: "Search failed: " + error.message
      });
    }
  }

  @Public()
  @Get('location/:ville')
  async findByLocation(@Param('ville') ville: string, @Res() response: Response) {
    try {
      const results = await this.offreemploiService.findByLocation(ville);
      return response.status(HttpStatus.OK).json({
        success: true,
        message: "Jobs by location retrieved",
        data: results
      });
    } catch (error: any) {
      return response.status(HttpStatus.BAD_REQUEST).json({
        success: false,
        message: "Location search failed: " + error.message
      });
    }
  }

  @Public()
  @Get(':id')
  async findOne(@Param('id') id: string, @Res() response: Response) {
    try {
      const offer = await this.offreemploiService.findOne(+id);
      return response.status(HttpStatus.OK).json({
        success: true,
        message: "Offer retrieved successfully",
        data: offer
      });
    } catch (error: any) {
      return response.status(HttpStatus.NOT_FOUND).json({
        success: false,
        statusCode: 404,
        message: "Error: offer not found - " + error.message
      });
    }
  }

  @Patch(':id')
  async update(
    @Param('id') id: string, 
    @Body() updateOffreemploiDto: UpdateOffreemploiDto, 
    @Res() response: Response
  ) {
    try {
      const offer = await this.offreemploiService.update(+id, updateOffreemploiDto);
      return response.status(HttpStatus.OK).json({
        success: true,
        message: "Offer updated successfully",
        data: offer
      });
    } catch (error: any) {
      return response.status(HttpStatus.BAD_REQUEST).json({
        success: false,
        statusCode: 400,
        message: "Error: update failed - " + error.message
      });
    }
  }

  @Delete(':id')
  async remove(@Param('id') id: string, @Res() response: Response) {
    try {
      await this.offreemploiService.remove(+id);
      return response.status(HttpStatus.OK).json({
        success: true,
        message: "Offer removed successfully",
        id: +id
      });
    } catch (error: any) {
      return response.status(HttpStatus.NOT_FOUND).json({
        success: false,
        statusCode: 404,
        message: "Error: offer not found - " + error.message
      });
    }
  }

  @Post(':id/increment-views')
  async incrementViews(@Param('id') id: string, @Res() response: Response) {
    try {
      const offer = await this.offreemploiService.incrementViews(+id);
      return response.status(HttpStatus.OK).json({
        success: true,
        message: "Views incremented",
        data: offer
      });
    } catch (error: any) {
      return response.status(HttpStatus.NOT_FOUND).json({
        success: false,
        message: error.message
      });
    }
  }
}
