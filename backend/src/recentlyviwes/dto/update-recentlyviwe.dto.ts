import { PartialType } from '@nestjs/mapped-types';
import { CreateRecentlyviweDto } from './create-recentlyviwe.dto';

export class UpdateRecentlyviweDto extends PartialType(CreateRecentlyviweDto) {}