// company-analytics/dto/update-company-analytic.dto.ts
import { PartialType } from '@nestjs/mapped-types';
import { CreateCompanyAnalyticDto } from './create-company-analytic.dto';

export class UpdateCompanyAnalyticDto extends PartialType(CreateCompanyAnalyticDto) {}