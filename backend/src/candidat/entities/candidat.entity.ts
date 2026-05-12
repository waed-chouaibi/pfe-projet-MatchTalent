// src/candidat/entities/candidat.entity.ts - KEEP AS IS (it's correct)
import { Condidature } from "../../condidature/entities/condidature.entity";
import { Conversation } from "../../conversation/entities/conversation.entity";
import { Utilisateur } from "../../utilisateur/entities/utilisateur.entity";
import { ChildEntity, Column, OneToMany, OneToOne, ManyToMany, JoinTable } from "typeorm";
import { Notification } from "../../notification/entities/notification.entity";
import { Cv } from "../../cv/entities/cv.entity";
import { Certification } from "../../certification/entities/certification.entity";
import { Formation } from "../../formation/entities/formation.entity";
import { Experience } from "../../experience/entities/experience.entity";
import { Competence } from "../../competence/entities/competence.entity";
import { Recommendation } from "../../recommendations/entities/recommendation.entity";
import { SavedJob } from "../../savedjobs/entities/savedjob.entity";

@ChildEntity("Candidat")
export class Candidat extends Utilisateur {
    @Column({ nullable: true })
    ville!: string;

    @Column({ nullable: true })
    niveauEtudes!: string;

    @Column({ nullable: true, type: "int" })
    anneeExperience!: number;

    @Column({ nullable: true })
    imageURL!: string;

    // ✅ Additional profile fields
    @Column({ nullable: true, type: "text" })
    bio!: string;

    @Column({ nullable: true })
    titre!: string;

    @Column({ nullable: true })
    website!: string;

    @Column({ nullable: true })
    linkedin!: string;

    @Column({ nullable: true })
    github!: string;

    @Column({ nullable: true, type: "text" })
    coverImage!: string;

    // Helper getters for compatibility with company-candidats service
    get firstName(): string {
        return this.prenom || '';
    }

    get lastName(): string {
        return this.nom || '';
    }

    get phone(): string {
        return this.telephone || '';
    }

    get location(): string {
        return this.ville || '';
    }

    get skills(): string[] {
        return this.competence?.map(c => c.nom) || [];
    }

    get currentJobTitle(): string {
        return this.titre || '';
    }

    get yearsOfExperience(): number {
        return this.anneeExperience || 0;
    }

    get education(): string {
        return this.niveauEtudes || '';
    }

    // Relations
    @OneToMany(() => Competence, competence => competence.candidat, {
        cascade: true
    })
    competence!: Competence[];

    @OneToMany(() => Experience, experience => experience.candidat, {
        cascade: true
    })
    experience!: Experience[];

    @OneToMany(() => Formation, formation => formation.candidat, {
        cascade: true
    })
    formartion!: Formation[];

    @OneToMany(() => Certification, certification => certification.candidat, {
        cascade: true
    })
    certification!: Certification[];

    @OneToOne(() => Cv, cv => cv.candidat, {
        cascade: true
    })
    cv!: Cv;

    @OneToMany(() => Condidature, condidature => condidature.candidat, {
        cascade: true
    })
    condidatures!: Condidature[];

    @OneToMany(() => SavedJob, savedJob => savedJob.candidat, {
        cascade: true
    })
    savedJobs!: SavedJob[];

    @OneToMany(() => Recommendation, recommendation => recommendation.candidat, {
        cascade: true
    })
    recommendations!: Recommendation[];

    @OneToMany(() => Notification, notification => notification.candidat, {
        cascade: true
    })
    notifications!: Notification[];

    @OneToMany(() => Conversation, conversation => conversation.user1)
    conversationsAsUser1!: Conversation[];

    @OneToMany(() => Conversation, conversation => conversation.user2)
    conversationsAsUser2!: Conversation[];
}