import { PartialType } from '@nestjs/mapped-types';
import { CreateMyapplicationDto } from './create-myapplication.dto';

export class UpdateMyapplicationDto extends PartialType(CreateMyapplicationDto) {}
