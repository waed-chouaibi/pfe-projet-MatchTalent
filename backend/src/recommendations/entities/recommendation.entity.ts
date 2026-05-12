import { Entity, PrimaryGeneratedColumn, Column, ManyToOne, CreateDateColumn, UpdateDateColumn } from 'typeorm';
import { Candidat } from '../../candidat/entities/candidat.entity';
import { Offreemploi } from '../../offreemploi/entities/offreemploi.entity';

@Entity('recommendations')
export class Recommendation {
    @PrimaryGeneratedColumn()
    id!: number;

    @Column()
    candidatId!: number;

    @Column()
    offreId!: number;

    @Column({ type: 'float', default: 0 })
    matchScore!: number;

    @Column({ default: false })
    isViewed!: boolean;

    @Column({ default: false })
    isApplied!: boolean;

    @Column({ type: 'text', nullable: true })
    reason!: string;

    @CreateDateColumn()
    createdAt!: Date;

    @UpdateDateColumn()
    updatedAt!: Date;

    @ManyToOne(() => Candidat, candidat => candidat.recommendations)
    candidat!: Candidat;

    @ManyToOne(() => Offreemploi, offre => offre.recommendations)
    offre!: Offreemploi;
}