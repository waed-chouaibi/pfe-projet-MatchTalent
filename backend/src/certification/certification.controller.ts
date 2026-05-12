import { Controller, Get, Post, Body, Patch, Param, Delete, Res, HttpStatus, UseGuards } from '@nestjs/common';
import { CertificationService } from './certification.service';
import { CreateCertificationDto } from './dto/create-certification.dto';
import { UpdateCertificationDto } from './dto/update-certification.dto';
import { AccessTokenGuard } from '../common/guards/accessToken.guard';
import { Response } from 'express';

@Controller('certification')
export class CertificationController {
  constructor(private readonly certificationService: CertificationService) {}

  @Post()
  async create(@Body() createCertificationDto: CreateCertificationDto, @Res() response: Response) {
    try {
      const newCertification = await this.certificationService.create(createCertificationDto);
      return response.status(HttpStatus.CREATED).json({
        message: "certification created successfully",
        newCertification
      });
    } catch (error: any) {
      return response.status(HttpStatus.BAD_REQUEST).json({
        statusCode: 400,
        message: "error creating certification: " + error.message
      });
    }
  }

  @UseGuards(AccessTokenGuard)
  @Get()
  async findAll(@Res() response: Response) {
    try {
      const certification = await this.certificationService.findAll();
      return response.status(HttpStatus.OK).json({
        message: "all certifications retrieved successfully",
        certification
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
      const certification = await this.certificationService.findOne(id);
      return response.status(HttpStatus.OK).json({
        message: "certification retrieved successfully",
        certification
      });
    } catch (error: any) {
      return response.status(HttpStatus.BAD_REQUEST).json({
        statusCode: 400,
        message: "error: certification not found - " + error.message
      });
    }
  }

  @UseGuards(AccessTokenGuard)
  @Patch(':id')
  async update(@Param('id') id: number, @Body() updateCertificationDto: UpdateCertificationDto, @Res() response: Response) {
    try {
      const certification = await this.certificationService.update(id, updateCertificationDto);
      return response.status(HttpStatus.OK).json({
        message: "certification updated successfully",
        certification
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
      const certification = await this.certificationService.remove(id);
      return response.status(HttpStatus.OK).json({
        message: "certification removed successfully",
        certification
      });
    } catch (error: any) {
      return response.status(HttpStatus.BAD_REQUEST).json({
        statusCode: 400,
        message: "error: certification not found - " + error.message
      });
    }
  }
}