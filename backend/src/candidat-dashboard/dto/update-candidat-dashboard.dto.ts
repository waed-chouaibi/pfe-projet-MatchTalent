import { PartialType } from '@nestjs/mapped-types';
import { CreateCandidatDashboardDto } from './create-candidat-dashboard.dto';

export class UpdateCandidatDashboardDto extends PartialType(CreateCandidatDashboardDto) {}
