// src/settings/entities/settings.entity.ts
import { Entity, PrimaryGeneratedColumn, Column, CreateDateColumn, UpdateDateColumn, OneToOne, JoinColumn } from 'typeorm';
import { Utilisateur } from '../../utilisateur/entities/utilisateur.entity';

export enum ProfileVisibility {
    PUBLIC = 'public',
    RECRUITERS = 'recruiters',
    PRIVATE = 'private',
}

@Entity('user_settings')
export class Settings {
    @PrimaryGeneratedColumn()
    id!: number;

    @Column()
    userId!: number;

    @OneToOne(() => Utilisateur, utilisateur => utilisateur.settings, { onDelete: 'CASCADE' })
    @JoinColumn({ name: 'userId' })
    utilisateur!: Utilisateur;

    @Column()
    role!: string;

    // Notification Settings
    @Column({ default: true })
    emailAlerts!: boolean;

    @Column({ default: true })
    pushNotifications!: boolean;

    @Column({ default: true })
    jobRecommendations!: boolean;

    @Column({ default: false })
    marketingEmails!: boolean;

    // Privacy Settings
    @Column({
        type: 'enum',
        enum: ProfileVisibility,
        default: ProfileVisibility.PUBLIC
    })
    profileVisibility!: ProfileVisibility;

    @Column({ default: true })
    showEmail!: boolean;

    @Column({ default: false })
    showPhone!: boolean;

    @CreateDateColumn()
    createdAt!: Date;

    @UpdateDateColumn()
    updatedAt!: Date;
}