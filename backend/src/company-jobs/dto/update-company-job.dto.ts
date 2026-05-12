import { PartialType } from '@nestjs/mapped-types';
import { CreateCompanyJobDto } from './create-company-job.dto';

export class UpdateCompanyJobDto extends PartialType(CreateCompanyJobDto) {}
