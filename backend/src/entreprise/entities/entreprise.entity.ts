// src/entreprise/entities/entreprise.entity.ts - COMPLETE CORRECTED VERSION
import { Utilisateur } from "../../utilisateur/entities/utilisateur.entity";
import { ChildEntity, Column, OneToMany, CreateDateColumn, UpdateDateColumn } from "typeorm";
import { Offreemploi } from "../../offreemploi/entities/offreemploi.entity";
import { Conversation } from "../../conversation/entities/conversation.entity";
import { Notification } from "../../notification/entities/notification.entity";

@ChildEntity("Entreprise")
export class Entreprise extends Utilisateur {
    @Column()
    nomEntreprise!: string;

    @Column({ nullable: true })
    secteurActivite!: string;

    @Column({ nullable: true })
    taille!: string;

    @Column({ nullable: true })
    ville!: string;

    @Column({ nullable: true, type: "text" })
    description!: string;

    @Column({ nullable: true })
    logo!: string;

    @Column({ nullable: true })
    coverImage!: string;

    @Column({ nullable: true })
    website!: string;

    @Column({ nullable: true })
    linkedin!: string;

    @Column({ nullable: true })
    twitter!: string;

    @Column({ nullable: true })
    foundedYear!: number;

    @Column({ nullable: true })
    employeesCount!: string;

    // ✅ ADDED: CreatedAt and UpdatedAt columns
    @CreateDateColumn({ name: 'createdAt', type: 'timestamp', default: () => 'CURRENT_TIMESTAMP' })
    createdAt!: Date;

    @UpdateDateColumn({ name: 'updatedAt', type: 'timestamp', default: () => 'CURRENT_TIMESTAMP', onUpdate: 'CURRENT_TIMESTAMP' })
    updatedAt!: Date;

    @OneToMany(() => Offreemploi, offre => offre.entreprise, {
        cascade: true
    })
    offreemploi!: Offreemploi[];

    @OneToMany(() => Conversation, conversation => conversation.user1)
    conversationsAsUser1!: Conversation[];

    @OneToMany(() => Conversation, conversation => conversation.user2)
    conversationsAsUser2!: Conversation[];

    @OneToMany(() => Notification, notification => notification.entreprise, {
        cascade: true
    })
    notifications!: Notification[];
    @Column({ type: 'enum', enum: ['pending', 'approved', 'rejected'], default: 'pending' })
    status!: 'pending' | 'approved' | 'rejected';
    @Column({ type: 'boolean', default: false })
    isVerified!: boolean;
    @Column({ type: 'text', nullable: true })
    rejectionReason!: string;
    @Column({ type: 'timestamp', nullable: true })
    verifiedAt!: Date;
}