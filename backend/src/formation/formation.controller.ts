import { Controller, Get, Post, Body, Patch, Param, Delete, Res, HttpStatus, UseGuards } from '@nestjs/common';
import { FormationService } from './formation.service';
import { CreateFormationDto } from './dto/create-formation.dto';
import { UpdateFormationDto } from './dto/update-formation.dto';
import { AccessTokenGuard } from '../common/guards/accessToken.guard';
import { Response } from 'express';

@Controller('formation')
export class FormationController {
  constructor(private readonly formationService: FormationService) {}

  @Post()
  async create(@Body() createFormationDto: CreateFormationDto, @Res() response: Response) {
    try {
      const newFormation = await this.formationService.create(createFormationDto);
      return response.status(HttpStatus.CREATED).json({
        message: "formation created successfully",
        newFormation
      });
    } catch (error: any) {
      return response.status(HttpStatus.BAD_REQUEST).json({
        statusCode: 400,
        message: "error creating formation: " + error.message
      });
    }
  }

  @UseGuards(AccessTokenGuard)
  @Get()
  async findAll(@Res() response: Response) {
    try {
      const formation = await this.formationService.findAll();
      return response.status(HttpStatus.OK).json({
        message: "all formations retrieved successfully",
        formation
      });
    } catch (error: any) {
      return response.status(HttpStatus.BAD_REQUEST).json({
        statusCode: 400,
        message: "error: data not found - " + error.message
      });
    }
  }

  @UseGuards(AccessTokenGuard)
  @Get(':id')
  async findOne(@Param('id') id: number, @Res() response: Response) {
    try {
      const formation = await this.formationService.findOne(id);
      return response.status(HttpStatus.OK).json({
        message: "formation retrieved successfully",
        formation
      });
    } catch (error: any) {
      return response.status(HttpStatus.BAD_REQUEST).json({
        statusCode: 400,
        message: "error: formation not found - " + error.message
      });
    }
  }

  @UseGuards(AccessTokenGuard)
  @Patch(':id')
  async update(@Param('id') id: number, @Body() updateFormationDto: UpdateFormationDto, @Res() response: Response) {
    try {
      const formation = await this.formationService.update(id, updateFormationDto);
      return response.status(HttpStatus.OK).json({
        message: "formation updated successfully",
        formation
      });
    } catch (error: any) {
      return response.status(HttpStatus.BAD_REQUEST).json({
        statusCode: 400,
        message: "error: update failed - " + error.message
      });
    }
  }

  @UseGuards(AccessTokenGuard)
  @Delete(':id')
  async remove(@Param('id') id: number, @Res() response: Response) {
    try {
      const formation = await this.formationService.remove(id);
      return response.status(HttpStatus.OK).json({
        message: "formation removed successfully",
        formation
      });
    } catch (error: any) {
      return response.status(HttpStatus.BAD_REQUEST).json({
        statusCode: 400,
        message: "error: formation not found - " + error.message
      });
    }
  }
}