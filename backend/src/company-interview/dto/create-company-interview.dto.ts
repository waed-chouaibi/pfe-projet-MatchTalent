// src/company-interview/dto/create-company-interview.dto.ts
import { IsString, IsNotEmpty, IsNumber, IsOptional, IsDate, IsEnum, Min } from "class-validator";
import { Type } from "class-transformer";

export enum InterviewType {
  VIDEO_CALL = "Video Call",
  IN_PERSON = "In Person",
  PHONE = "Phone"
}

export enum InterviewStatus {
  SCHEDULED = "scheduled",
  COMPLETED = "completed",
  CANCELLED = "cancelled"
}

export class CreateCompanyInterviewDto {
  @IsNumber()
  @IsNotEmpty()
  @Min(1)
  companyId!: number;

  @IsNumber()
  @IsNotEmpty()
  @Min(1)
  candidateId!: number;

  @IsNumber()
  @IsOptional()
  jobId?: number;

  @IsString()
  @IsNotEmpty()
  candidateName!: string;

  @IsString()
  @IsNotEmpty()
  position!: string;

  @IsDate()
  @Type(() => Date)
  @IsNotEmpty()
  date!: Date;

  @IsString()
  @IsNotEmpty()
  time!: string;

  @IsEnum(InterviewType)
  @IsNotEmpty()
  type!: InterviewType;

  @IsString()
  @IsOptional()
  meetingLink?: string;

  @IsString()
  @IsOptional()
  location?: string;

  @IsEnum(InterviewStatus)
  @IsOptional()
  status?: InterviewStatus;

  @IsNumber()
  @IsOptional()
  matchScore?: number;
}