// src/savedjobs/entities/savedjob.entity.ts
import { Entity, Column, ManyToOne, PrimaryGeneratedColumn, CreateDateColumn, JoinColumn } from 'typeorm';
import { Candidat } from '../../candidat/entities/candidat.entity';
import { Offreemploi } from '../../offreemploi/entities/offreemploi.entity';

@Entity('saved_jobs')
export class SavedJob {
    @PrimaryGeneratedColumn()
    id!: number;

    @Column({ name: 'candidat_id' })
    candidat_id!: number;

    @Column({ name: 'job_id' })
    job_id!: number;

    @ManyToOne(() => Candidat, candidat => candidat.savedJobs)
    @JoinColumn({ name: 'candidat_id' })
    candidat!: Candidat;

    @ManyToOne(() => Offreemploi, offreemploi => offreemploi.savedBy)
    @JoinColumn({ name: 'job_id' })
    job!: Offreemploi;

    @CreateDateColumn({ name: 'saved_date' })
    saved_date!: Date;
}