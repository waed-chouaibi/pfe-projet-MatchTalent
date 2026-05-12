import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Conversation } from './entities/conversation.entity';
import { CreateConversationDto } from './dto/create-conversation.dto';
import { UpdateConversationDto } from './dto/update-conversation.dto';

@Injectable()
export class ConversationService {
    constructor(
        @InjectRepository(Conversation)
        private conversationRepository: Repository<Conversation>,
    ) {}

    async create(createConversationDto: CreateConversationDto): Promise<Conversation> {
        const conversation = this.conversationRepository.create({
            user1Id: createConversationDto.user1Id,
            user2Id: createConversationDto.user2Id,
            lastMessageTime: new Date(),
            createdAt: new Date(),
            updatedAt: new Date()
        });
        return await this.conversationRepository.save(conversation);
    }

    async findAll(): Promise<Conversation[]> {
        return await this.conversationRepository.find({
            relations: ['user1', 'user2', 'messages'],
            order: { lastMessageTime: 'DESC', updatedAt: 'DESC' }
        });
    }

    async findOne(id: number): Promise<Conversation> {
        const conversation = await this.conversationRepository.findOne({
            where: { id },
            relations: ['user1', 'user2', 'messages']
        });
        if (!conversation) {
            throw new NotFoundException(`Conversation with ID ${id} not found`);
        }
        return conversation;
    }

    async findOrCreateConversation(user1Id: number, user2Id: number): Promise<Conversation> {
        let conversation = await this.conversationRepository.findOne({
            where: [
                { user1Id: user1Id, user2Id: user2Id },
                { user1Id: user2Id, user2Id: user1Id }
            ]
        });

        if (!conversation) {
            const createDto = new CreateConversationDto();
            createDto.user1Id = user1Id;
            createDto.user2Id = user2Id;
            conversation = await this.create(createDto);
        }

        return conversation;
    }

    async getUserConversations(userId: number): Promise<Conversation[]> {
        return await this.conversationRepository.find({
            where: [
                { user1Id: userId },
                { user2Id: userId }
            ],
            relations: ['user1', 'user2', 'messages'],
            order: { lastMessageTime: 'DESC', updatedAt: 'DESC' }
        });
    }

    async updateLastMessage(id: number, lastMessage: string): Promise<void> {
        await this.conversationRepository.update(id, {
            lastMessage: lastMessage,
            lastMessageTime: new Date(),
            updatedAt: new Date()
        });
    }

    async update(id: number, updateConversationDto: UpdateConversationDto): Promise<Conversation> {
        const conversation = await this.findOne(id);
        
        if (updateConversationDto.lastMessage !== undefined) {
            conversation.lastMessage = updateConversationDto.lastMessage;
        }
        if (updateConversationDto.lastMessageTime !== undefined) {
            conversation.lastMessageTime = updateConversationDto.lastMessageTime;
        }
        
        conversation.updatedAt = new Date();
        
        return await this.conversationRepository.save(conversation);
    }

    async remove(id: number): Promise<void> {
        const result = await this.conversationRepository.delete(id);
        if (result.affected === 0) {
            throw new NotFoundException(`Conversation with ID ${id} not found`);
        }
    }
}