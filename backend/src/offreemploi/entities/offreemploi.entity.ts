// src/offreemploi/entities/offreemploi.entity.ts
import { Administrateur } from "../../administrateur/entities/administrateur.entity";
import { Condidature } from "../../condidature/entities/condidature.entity";
import { Entreprise } from "../../entreprise/entities/entreprise.entity";
import { Column, Entity, JoinColumn, ManyToOne, OneToMany, PrimaryGeneratedColumn, CreateDateColumn } from "typeorm";
import { Recommendation } from "../../recommendations/entities/recommendation.entity";
import { SavedJob } from "../../savedjobs/entities/savedjob.entity";

@Entity("offreemploi")
export class Offreemploi {
    @PrimaryGeneratedColumn()
    id!: number;

    @Column()
    titre!: string;

    @Column({ type: 'text' })
    description!: string;

    @Column({ nullable: true })
    competencesReuises!: string;

    @Column({ nullable: true })
    niveauEtudesRequises!: string;

    @Column({ default: 0 })
    anneesExperienceMin!: number;

    @Column()
    typeContrat!: string;

    @Column({ default: 0 })
    salaireMin!: number;

    @Column({ default: 0 })
    salaireMax!: number;

    @Column()
    ville!: string;

    @Column({ type: 'decimal', precision: 10, scale: 7, nullable: true })
    latitude!: number;

    @Column({ type: 'decimal', precision: 10, scale: 7, nullable: true })
    longitude!: number;

    @Column({ nullable: true })
    country!: string;

    @Column({ default: 0 })
    vues!: number;

    @Column({ default: 75 })
    tauxMatch!: number;

    @CreateDateColumn({ name: 'created_at' })
    created_at!: Date;

    @ManyToOne(() => Administrateur, administrateur => administrateur.offreemplois, {
        onDelete: 'CASCADE',
        nullable: true
    })
    @JoinColumn({ name: 'administrateur_id' })
    administrateur!: Administrateur;

    @OneToMany(() => Condidature, condidature => condidature.offreemploi, {
        cascade: true
    })
    condidatures!: Condidature[];

    @ManyToOne(() => Entreprise, entreprise => entreprise.offreemploi, {
        onDelete: 'CASCADE',
        nullable: false
    })
    @JoinColumn({ name: 'entreprise_id' })
    entreprise!: Entreprise;

    @OneToMany(() => Recommendation, recommendation => recommendation.offre, {
        cascade: true
    })
    recommendations!: Recommendation[];

    @OneToMany(() => SavedJob, savedJob => savedJob.job, {
        cascade: true
    })
    savedBy!: SavedJob[];
}