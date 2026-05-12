// src/message/dto/send-message.dto.ts
import { IsNotEmpty, IsNumber, IsString } from 'class-validator';

export class SendMessageDto {
    @IsNumber()
    @IsNotEmpty()
    receiverId!: number;

    @IsString()
    @IsNotEmpty()
    content!: string;
}