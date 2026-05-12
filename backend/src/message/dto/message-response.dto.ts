// src/message/dto/message-response.dto.ts
export class MessageResponseDto {
    id!: number;
    content!: string;
    createdAt!: Date;
    conversationId!: number;
    sender!: {
        id: number;
        name: string;
    };
}