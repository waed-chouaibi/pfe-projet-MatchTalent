// src/company-interview/company-interview.controller.ts
import { Controller, Get, Post, Body, Patch, Param, Delete, Query, UseGuards, Req, Res, HttpStatus } from '@nestjs/common';
import { CompanyInterviewService } from './company-interview.service';
import { CreateCompanyInterviewDto } from './dto/create-company-interview.dto';
import { UpdateCompanyInterviewDto } from './dto/update-company-interview.dto';
import { AccessTokenGuard } from '../common/guards/accessToken.guard';
import { Response, Request } from 'express';

interface CustomRequest extends Request {
  user: {
    id: number;
    sub: number;
    email: string;
    role?: string;
  };
}

@Controller('company-interviews')
@UseGuards(AccessTokenGuard)
export class CompanyInterviewController {
  constructor(private readonly interviewService: CompanyInterviewService) {}

  @Post()
  async create(@Body() createDto: CreateCompanyInterviewDto, @Res() response: Response) {
    try {
      const interview = await this.interviewService.create(createDto);
      return response.status(HttpStatus.CREATED).json({
        success: true,
        message: "Interview scheduled successfully",
        data: interview
      });
    } catch (error: any) {
      return response.status(HttpStatus.BAD_REQUEST).json({
        success: false,
        message: error.message || "Failed to schedule interview"
      });
    }
  }

  @Get()
  async findAll(@Res() response: Response) {
    try {
      const interviews = await this.interviewService.findAll();
      return response.status(HttpStatus.OK).json({
        success: true,
        data: interviews
      });
    } catch (error: any) {
      return response.status(HttpStatus.BAD_REQUEST).json({
        success: false,
        message: error.message
      });
    }
  }

  @Get('company')
  async findByCompany(@Req() req: CustomRequest, @Res() response: Response) {
    try {
      const companyId = req.user.id || req.user.sub;
      const interviews = await this.interviewService.findByCompany(companyId);
      return response.status(HttpStatus.OK).json({
        success: true,
        data: interviews
      });
    } catch (error: any) {
      return response.status(HttpStatus.BAD_REQUEST).json({
        success: false,
        message: error.message,
        data: []
      });
    }
  }

  @Get('upcoming')
  async getUpcoming(@Req() req: CustomRequest, @Res() response: Response) {
    try {
      const companyId = req.user.id || req.user.sub;
      const interviews = await this.interviewService.findUpcoming(companyId);
      return response.status(HttpStatus.OK).json({
        success: true,
        data: interviews
      });
    } catch (error: any) {
      return response.status(HttpStatus.BAD_REQUEST).json({
        success: false,
        message: error.message,
        data: []
      });
    }
  }

  @Get('stats')
  async getStats(@Req() req: CustomRequest, @Res() response: Response) {
    try {
      const companyId = req.user.id || req.user.sub;
      const stats = await this.interviewService.getStats(companyId);
      return response.status(HttpStatus.OK).json({
        success: true,
        data: stats
      });
    } catch (error: any) {
      return response.status(HttpStatus.BAD_REQUEST).json({
        success: false,
        message: error.message
      });
    }
  }

  @Get(':id')
  async findOne(@Param('id') id: string, @Res() response: Response) {
    try {
      const interview = await this.interviewService.findOne(+id);
      return response.status(HttpStatus.OK).json({
        success: true,
        data: interview
      });
    } catch (error: any) {
      return response.status(HttpStatus.NOT_FOUND).json({
        success: false,
        message: error.message
      });
    }
  }

  @Patch(':id')
  async update(@Param('id') id: string, @Body() updateDto: UpdateCompanyInterviewDto, @Res() response: Response) {
    try {
      const interview = await this.interviewService.update(+id, updateDto);
      return response.status(HttpStatus.OK).json({
        success: true,
        message: "Interview updated successfully",
        data: interview
      });
    } catch (error: any) {
      return response.status(HttpStatus.BAD_REQUEST).json({
        success: false,
        message: error.message
      });
    }
  }

  @Patch(':id/status')
  async updateStatus(@Param('id') id: string, @Body('status') status: string, @Res() response: Response) {
    try {
      const interview = await this.interviewService.updateStatus(+id, status as any);
      return response.status(HttpStatus.OK).json({
        success: true,
        message: `Interview status updated to ${status}`,
        data: interview
      });
    } catch (error: any) {
      return response.status(HttpStatus.BAD_REQUEST).json({
        success: false,
        message: error.message
      });
    }
  }

  @Patch(':id/reschedule')
  async reschedule(
    @Param('id') id: string,
    @Body() body: { date: string; time: string },
    @Res() response: Response
  ) {
    try {
      const interview = await this.interviewService.reschedule(+id, new Date(body.date), body.time);
      return response.status(HttpStatus.OK).json({
        success: true,
        message: "Interview rescheduled successfully",
        data: interview
      });
    } catch (error: any) {
      return response.status(HttpStatus.BAD_REQUEST).json({
        success: false,
        message: error.message
      });
    }
  }

  @Delete(':id')
  async remove(@Param('id') id: string, @Res() response: Response) {
    try {
      const result = await this.interviewService.remove(+id);
      return response.status(HttpStatus.OK).json({
        success: true,
        message: result.message
      });
    } catch (error: any) {
      return response.status(HttpStatus.BAD_REQUEST).json({
        success: false,
        message: error.message
      });
    }
  }
}