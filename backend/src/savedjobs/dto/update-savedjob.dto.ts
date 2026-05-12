// src/savedjobs/dto/update-savedjob.dto.ts
import { PartialType } from '@nestjs/mapped-types';
import { CreateSavedjobDto } from './create-savedjob.dto';

export class UpdateSavedjobDto extends PartialType(CreateSavedjobDto) {}