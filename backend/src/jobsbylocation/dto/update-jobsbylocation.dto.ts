import { PartialType } from '@nestjs/mapped-types';
import { CreateJobsbylocationDto } from './create-jobsbylocation.dto';

export class UpdateJobsbylocationDto extends PartialType(CreateJobsbylocationDto) {}
