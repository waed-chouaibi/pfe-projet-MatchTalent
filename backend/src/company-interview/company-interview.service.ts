// src/company-interview/company-interview.service.ts
import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository, Between, LessThan, MoreThan } from 'typeorm';
import { CreateCompanyInterviewDto, InterviewStatus, InterviewType } from './dto/create-company-interview.dto';
import { UpdateCompanyInterviewDto } from './dto/update-company-interview.dto';
import { CompanyInterview } from './entities/company-interview.entity';

@Injectable()
export class CompanyInterviewService {
  constructor(
    @InjectRepository(CompanyInterview)
    private interviewRepository: Repository<CompanyInterview>,
  ) {}

  async create(createDto: CreateCompanyInterviewDto): Promise<CompanyInterview> {
    const interview = this.interviewRepository.create({
      ...createDto,
      status: InterviewStatus.SCHEDULED,
    });
    return await this.interviewRepository.save(interview);
  }

  async findAll(): Promise<CompanyInterview[]> {
    return await this.interviewRepository.find({
      relations: ['company', 'candidate', 'job'],
      order: { date: 'ASC', time: 'ASC' },
    });
  }

  async findByCompany(companyId: number): Promise<CompanyInterview[]> {
    return await this.interviewRepository.find({
      where: { companyId },
      relations: ['candidate', 'job'],
      order: { date: 'ASC', time: 'ASC' },
    });
  }

  async findByCandidate(candidateId: number): Promise<CompanyInterview[]> {
    return await this.interviewRepository.find({
      where: { candidateId },
      relations: ['company', 'job'],
      order: { date: 'ASC', time: 'ASC' },
    });
  }

  async findUpcoming(companyId: number): Promise<CompanyInterview[]> {
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    
    return await this.interviewRepository.find({
      where: { 
        companyId,
        status: InterviewStatus.SCHEDULED,
        date: MoreThan(today)
      },
      relations: ['candidate', 'job'],
      order: { date: 'ASC', time: 'ASC' },
    });
  }

  async findOne(id: number): Promise<CompanyInterview> {
    const interview = await this.interviewRepository.findOne({
      where: { id },
      relations: ['company', 'candidate', 'job'],
    });
    
    if (!interview) {
      throw new NotFoundException(`Interview with ID ${id} not found`);
    }
    return interview;
  }

  async update(id: number, updateDto: UpdateCompanyInterviewDto): Promise<CompanyInterview> {
    const interview = await this.findOne(id);
    Object.assign(interview, updateDto);
    return await this.interviewRepository.save(interview);
  }

  async updateStatus(id: number, status: InterviewStatus): Promise<CompanyInterview> {
    const interview = await this.findOne(id);
    interview.status = status;
    return await this.interviewRepository.save(interview);
  }

  async reschedule(id: number, date: Date, time: string): Promise<CompanyInterview> {
    const interview = await this.findOne(id);
    interview.date = date;
    interview.time = time;
    return await this.interviewRepository.save(interview);
  }

  async remove(id: number): Promise<{ message: string }> {
    const result = await this.interviewRepository.delete(id);
    if (result.affected === 0) {
      throw new NotFoundException(`Interview with ID ${id} not found`);
    }
    return { message: `Interview ${id} removed successfully` };
  }

  async getStats(companyId: number): Promise<any> {
    const all = await this.interviewRepository.find({ where: { companyId } });
    const upcoming = await this.findUpcoming(companyId);
    
    return {
      total: all.length,
      scheduled: all.filter(i => i.status === InterviewStatus.SCHEDULED).length,
      completed: all.filter(i => i.status === InterviewStatus.COMPLETED).length,
      cancelled: all.filter(i => i.status === InterviewStatus.CANCELLED).length,
      upcoming: upcoming.length,
    };
  }
}