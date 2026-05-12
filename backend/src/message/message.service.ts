// src/message/message.service.ts - COMPLETE CORRECTED VERSION
import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository, Not, DataSource } from 'typeorm';
import { Message } from './entities/message.entity';
import { Conversation } from '../conversation/entities/conversation.entity';

export interface MessageOutput {
    id: number;
    content: string;
    createdAt: Date;
    conversationId: number;
    sender: { id: number; name: string };
    isRead?: boolean;
}

@Injectable()
export class MessageService {
    constructor(
        @InjectRepository(Message)
        private messageRepository: Repository<Message>,
        @InjectRepository(Conversation)
        private conversationRepository: Repository<Conversation>,
        private dataSource: DataSource,
    ) {}

    async sendMessage(senderId: number, receiverId: number, content: string): Promise<MessageOutput> {
        return await this.dataSource.transaction(async (manager) => {
            const conversationRepo = manager.getRepository(Conversation);
            const messageRepo = manager.getRepository(Message);

            // Find or create conversation
            let conversation = await conversationRepo.findOne({
                where: [
                    { user1Id: senderId, user2Id: receiverId },
                    { user1Id: receiverId, user2Id: senderId }
                ]
            });

            if (!conversation) {
                try {
                    conversation = await conversationRepo.save({
                        user1Id: senderId,
                        user2Id: receiverId,
                        lastMessageTime: new Date(),
                    });
                } catch {
                    conversation = await conversationRepo.findOne({
                        where: [
                            { user1Id: senderId, user2Id: receiverId },
                            { user1Id: receiverId, user2Id: senderId }
                        ]
                    });
                }
            }

            if (!conversation) {
                throw new NotFoundException('Failed to create or find conversation');
            }

            const message = messageRepo.create({
                content,
                senderId,
                conversationId: conversation.id,
                isRead: false,
            });
            await messageRepo.save(message);

            await conversationRepo.update(conversation.id, {
                lastMessage: content,
                lastMessageTime: new Date(),
                updatedAt: new Date(),
            });

            const fullMessage = await messageRepo.findOne({
                where: { id: message.id },
                relations: ['sender'],
            });

            if (!fullMessage) {
                throw new NotFoundException(`Message ${message.id} not found after creation`);
            }

            return this.formatMessage(fullMessage);
        });
    }

    async getConversationMessages(conversationId: number, userId: number): Promise<MessageOutput[]> {
        const conversation = await this.conversationRepository.findOne({
            where: { id: conversationId },
        });

        if (!conversation || (conversation.user1Id !== userId && conversation.user2Id !== userId)) {
            throw new NotFoundException('Conversation not found');
        }

        const messages = await this.messageRepository.find({
            where: { conversationId },
            relations: ['sender'],
            order: { createdAt: 'ASC' },
        });

        await this.messageRepository.update(
            { conversationId, isRead: false, senderId: Not(userId) },
            { isRead: true },
        );

        return messages.map(m => this.formatMessage(m));
    }

    // ==================== FIXED: Handle empty conversations correctly ====================
    async getUserConversations(userId: number): Promise<any[]> {
        const conversations = await this.conversationRepository.find({
            where: [{ user1Id: userId }, { user2Id: userId }],
            relations: ['user1', 'user2'],
            order: { lastMessageTime: 'DESC' },
        });

        // ✅ CRITICAL FIX: Return empty array if no conversations
        if (conversations.length === 0) {
            return [];
        }

        const conversationIds = conversations.map(c => c.id);
        
        const unreadCounts = await this.messageRepository
            .createQueryBuilder('m')
            .select('m.conversationId', 'conversationId')
            .addSelect('COUNT(*)', 'count')
            .where('m.conversationId IN (:...ids)', { ids: conversationIds })
            .andWhere('m.isRead = false')
            .andWhere('m.senderId != :userId', { userId })
            .groupBy('m.conversationId')
            .getRawMany();

        const unreadMap = new Map(unreadCounts.map(u => [Number(u.conversationId), Number(u.count)]));

        return conversations.map(conv => {
            const otherUser = conv.user1Id === userId ? conv.user2 : conv.user1;
            return {
                id: conv.id,
                otherUserId: otherUser.id,
                name: `${otherUser.prenom || ''} ${otherUser.nom || ''}`.trim() || otherUser.email,
                email: otherUser.email,
                lastMessage: conv.lastMessage,
                lastMessageTime: conv.lastMessageTime,
                unreadCount: unreadMap.get(conv.id) || 0,
            };
        });
    }

    async getUnreadCount(userId: number): Promise<number> {
        return await this.messageRepository
            .createQueryBuilder('m')
            .innerJoin('m.conversation', 'c')
            .where('(c.user1Id = :userId OR c.user2Id = :userId)', { userId })
            .andWhere('m.isRead = false')
            .andWhere('m.senderId != :userId', { userId })
            .getCount();
    }

    async markAsRead(conversationId: number, userId: number): Promise<number> {
        const result = await this.messageRepository.update(
            { conversationId, isRead: false, senderId: Not(userId) },
            { isRead: true },
        );
        return result.affected || 0;
    }

    async getConversationById(conversationId: number): Promise<Conversation | null> {
        return await this.conversationRepository.findOne({
            where: { id: conversationId },
            relations: ['user1', 'user2'],
        });
    }

    private formatMessage(message: Message): MessageOutput {
        return {
            id: message.id,
            content: message.content,
            createdAt: message.createdAt,
            conversationId: message.conversationId,
            sender: {
                id: message.sender.id,
                name: `${message.sender.prenom || ''} ${message.sender.nom || ''}`.trim() || message.sender.email,
            },
            isRead: message.isRead,
        };
    }
}