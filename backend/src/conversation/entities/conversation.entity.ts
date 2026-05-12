import { Entity, PrimaryGeneratedColumn, Column, CreateDateColumn, UpdateDateColumn, Index, ManyToOne, JoinColumn, OneToMany, Unique } from 'typeorm';
import { Utilisateur } from '../../utilisateur/entities/utilisateur.entity';
import { Message } from '../../message/entities/message.entity';

@Entity('conversations')
@Unique(['user1Id', 'user2Id'])
export class Conversation {
    @PrimaryGeneratedColumn()
    id!: number;

    @Column({ name: 'user1_id', nullable: false })
    user1Id!: number;

    @Column({ name: 'user2_id', nullable: false })
    user2Id!: number;

    @Column({ nullable: true, name: 'last_message' })
    lastMessage!: string;

    @Column({ type: 'timestamp', nullable: true, name: 'last_message_time' })
    lastMessageTime!: Date;

    @CreateDateColumn({ name: 'created_at' })
    createdAt!: Date;

    @UpdateDateColumn({ name: 'updated_at' })
    updatedAt!: Date;

    @ManyToOne(() => Utilisateur)
    @JoinColumn({ name: 'user1_id' })
    user1!: Utilisateur;

    @ManyToOne(() => Utilisateur)
    @JoinColumn({ name: 'user2_id' })
    user2!: Utilisateur;

    @OneToMany(() => Message, msg => msg.conversation)
    messages!: Message[];
}