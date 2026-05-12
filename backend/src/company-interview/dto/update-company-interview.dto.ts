// src/company-interview/dto/update-company-interview.dto.ts
import { PartialType } from '@nestjs/mapped-types';
import { CreateCompanyInterviewDto } from './create-company-interview.dto';
import { IsString, IsOptional, IsEnum, IsDate } from 'class-validator';
import { Type } from 'class-transformer';
import { InterviewStatus, InterviewType } from './create-company-interview.dto';

export class UpdateCompanyInterviewDto extends PartialType(CreateCompanyInterviewDto) {
  @IsOptional()
  @IsString()
  candidateName?: string;

  @IsOptional()
  @IsString()
  position?: string;

  @IsOptional()
  @IsDate()
  @Type(() => Date)
  date?: Date;

  @IsOptional()
  @IsString()
  time?: string;

  @IsOptional()
  @IsEnum(InterviewType)
  type?: InterviewType;

  @IsOptional()
  @IsString()
  meetingLink?: string;

  @IsOptional()
  @IsString()
  location?: string;

  @IsOptional()
  @IsEnum(InterviewStatus)
  status?: InterviewStatus;
}