import { PartialType } from '@nestjs/mapped-types';
import { CreateCompanyDashboardDto } from './create-company-dashboard.dto';

export class UpdateCompanyDashboardDto extends PartialType(CreateCompanyDashboardDto) {}
