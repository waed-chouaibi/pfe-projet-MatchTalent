import { Controller, Get, Post, Body, Patch, Param, Delete, Res, HttpStatus, UseGuards } from '@nestjs/common';
import { CompetenceService } from './competence.service';
import { CreateCompetenceDto } from './dto/create-competence.dto';
import { UpdateCompetenceDto } from './dto/update-competence.dto';
import { Competence } from './entities/competence.entity';
import { AccessTokenGuard } from '../common/guards/accessToken.guard';
import { Response } from 'express';

@Controller('competence')
export class CompetenceController {
  constructor(private readonly competenceService: CompetenceService) {}

  @Post()
  async create(@Body() createCompetenceDto: CreateCompetenceDto, @Res() response: Response) {
    try {
      const newCompetence = await this.competenceService.create(createCompetenceDto);
      return response.status(HttpStatus.CREATED).json({
        message: "competence created successfully",
        newCompetence
      });
    } catch (error: any) {
      return response.status(HttpStatus.BAD_REQUEST).json({
        statusCode: 400,
        message: "error creating competence: " + error.message
      });
    }
  }

  @UseGuards(AccessTokenGuard)
  @Get()
  async findAll(@Res() response: Response) {
    try {
      const competence = await this.competenceService.findAll();
      return response.status(HttpStatus.OK).json({
        message: "all competences retrieved successfully",
        competence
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
      const competence = await this.competenceService.findOne(id);
      return response.status(HttpStatus.OK).json({
        message: "competence retrieved successfully",
        competence
      });
    } catch (error: any) {
      return response.status(HttpStatus.BAD_REQUEST).json({
        statusCode: 400,
        message: "error: competence not found - " + error.message
      });
    }
  }

  @UseGuards(AccessTokenGuard)
  @Patch(':id')
  async update(@Param('id') id: number, @Body() updateCompetenceDto: UpdateCompetenceDto, @Res() response: Response) {
    try {
      const updatedCompetence = await this.competenceService.update(id, updateCompetenceDto);
      return response.status(HttpStatus.OK).json({
        message: "competence updated successfully",
        updatedCompetence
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
      const removedCompetence = await this.competenceService.remove(id);
      return response.status(HttpStatus.OK).json({
        message: "competence removed successfully",
        removedCompetence
      });
    } catch (error: any) {
      return response.status(HttpStatus.BAD_REQUEST).json({
        statusCode: 400,
        message: "error: competence not found - " + error.message
      });
    }
  }
}