// src/message/dto/create-message.dto.ts
import { IsString, IsNotEmpty, IsNumber, Min, IsOptional } from "class-validator";
import { Type } from "class-transformer";

export class CreateMessageDto {
    @IsString()
    @IsNotEmpty()
    contenu!: string;

    @IsNumber()
    @Min(1)
    conversationId!: number;

    @IsNumber()
    @IsOptional()
    expediteurId?: number;
}