// src/condidature/entities/condidature.entity.ts
import { Candidat } from "../../candidat/entities/candidat.entity";
import { Offreemploi } from "../../offreemploi/entities/offreemploi.entity";
import { Column, Entity, JoinColumn, ManyToOne, PrimaryGeneratedColumn, CreateDateColumn } from "typeorm";

@Entity("Condidature")
export class Condidature {
    @PrimaryGeneratedColumn()
    id!: number;

    @CreateDateColumn({ name: 'dateCandidature' })
    dateCandidature!: Date;

    @Column({ default: 'pending' })
    statut!: string;

    @Column({ default: 75 })
    scoreCompatibilite!: number;

    @ManyToOne(() => Candidat, candidat => candidat.condidatures, {
        onDelete: "CASCADE"
    })
    @JoinColumn({ name: 'candidat_id' })
    candidat!: Candidat;

    @ManyToOne(() => Offreemploi, offreemploi => offreemploi.condidatures, {
        onDelete: 'CASCADE'
    })
    @JoinColumn({ name: 'offremploi_id' })
    offreemploi!: Offreemploi;
}