import { IsNumber, IsOptional } from 'class-validator';

export class CreateConversationDto {
    @IsNumber()
    user1Id!: number;

    @IsNumber()
    user2Id!: number;

    @IsOptional()
    lastMessage?: string;

    @IsOptional()
    lastMessageTime?: Date;
}