import { Entity, PrimaryGeneratedColumn, Column, CreateDateColumn, Index, ManyToOne, JoinColumn } from 'typeorm';
import { Conversation } from '../../conversation/entities/conversation.entity';
import { Utilisateur } from '../../utilisateur/entities/utilisateur.entity';

@Entity('messages')
@Index(['conversationId', 'createdAt'])
@Index(['senderId', 'isRead'])
export class Message {
    @PrimaryGeneratedColumn()
    id!: number;

    @Column({ type: 'text' })
    content!: string;

    @Column({ name: 'sender_id', nullable: false })
    senderId!: number;

    @Column({ name: 'conversation_id', nullable: false })
    conversationId!: number;

    @Column({ default: false, name: 'is_read' })
    isRead!: boolean;

    @CreateDateColumn({ name: 'created_at' })
    createdAt!: Date;

    @ManyToOne(() => Utilisateur)
    @JoinColumn({ name: 'sender_id' })
    sender!: Utilisateur;

    @ManyToOne(() => Conversation, conv => conv.messages)
    @JoinColumn({ name: 'conversation_id' })
    conversation!: Conversation;
}