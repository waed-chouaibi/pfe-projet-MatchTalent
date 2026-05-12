// src/savedjobs/dto/create-savedjob.dto.ts
import { IsNumber, IsNotEmpty } from 'class-validator';

export class CreateSavedjobDto {
    @IsNumber()
    @IsNotEmpty()
    jobId!: number;
}