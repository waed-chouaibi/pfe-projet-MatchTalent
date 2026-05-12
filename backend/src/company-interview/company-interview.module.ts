// src/company-interview/company-interview.module.ts
import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { CompanyInterviewService } from './company-interview.service';
import { CompanyInterviewController } from './company-interview.controller';
import { CompanyInterview } from './entities/company-interview.entity';

@Module({
  imports: [TypeOrmModule.forFeature([CompanyInterview])],
  controllers: [CompanyInterviewController],
  providers: [CompanyInterviewService],
  exports: [CompanyInterviewService],
})
export class CompanyInterviewModule {}