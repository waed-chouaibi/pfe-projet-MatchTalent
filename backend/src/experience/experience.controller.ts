import { Controller, Get, Post, Body, Patch, Param, Delete, Res, HttpStatus, UseGuards } from '@nestjs/common';
import { ExperienceService } from './experience.service';
import { CreateExperienceDto } from './dto/create-experience.dto';
import { UpdateExperienceDto } from './dto/update-experience.dto';
import { AccessTokenGuard } from '../common/guards/accessToken.guard';
import { Response } from 'express';

@Controller('experience')
export class ExperienceController {
  constructor(private readonly experienceService: ExperienceService) {}

  @Post()
  async create(@Body() createExperienceDto: CreateExperienceDto, @Res() response: Response) {
    try {
      const newExperience = await this.experienceService.create(createExperienceDto);
      return response.status(HttpStatus.CREATED).json({
        message: "experience created successfully",
        newExperience
      });
    } catch (error: any) {
      return response.status(HttpStatus.BAD_REQUEST).json({
        statusCode: 400,
        message: "error creating experience: " + error.message
      });
    }
  }

  @UseGuards(AccessTokenGuard)
  @Get()
  async findAll(@Res() response: Response) {
    try {
      const experiences = await this.experienceService.findAll();
      return response.status(HttpStatus.OK).json({
        message: "all experiences retrieved successfully",
        experiences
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
      const experience = await this.experienceService.findOne(id);
      return response.status(HttpStatus.OK).json({
        message: "experience retrieved successfully",
        experience
      });
    } catch (error: any) {
      return response.status(HttpStatus.BAD_REQUEST).json({
        statusCode: 400,
        message: "error: experience not found - " + error.message
      });
    }
  }

  @UseGuards(AccessTokenGuard)
  @Patch(':id')
  async update(@Param('id') id: number, @Body() updateExperienceDto: UpdateExperienceDto, @Res() response: Response) {
    try {
      const updatedExperience = await this.experienceService.update(id, updateExperienceDto);
      return response.status(HttpStatus.OK).json({
        message: "experience updated successfully",
        updatedExperience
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
      const removedExperience = await this.experienceService.remove(id);
      return response.status(HttpStatus.OK).json({
        message: "experience removed successfully",
        removedExperience
      });
    } catch (error: any) {
      return response.status(HttpStatus.BAD_REQUEST).json({
        statusCode: 400,
        message: "error: experience not found - " + error.message
      });
    }
  }
}