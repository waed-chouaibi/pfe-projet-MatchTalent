// src/company-candidats/entities/company-candidat.entity.ts
import { Entity, Column, PrimaryGeneratedColumn, CreateDateColumn, ManyToOne, JoinColumn } from 'typeorm';
import { Entreprise } from '../../entreprise/entities/entreprise.entity';
import { Candidat } from '../../candidat/entities/candidat.entity';
import { Offreemploi } from '../../offreemploi/entities/offreemploi.entity';

@Entity('company_candidats')
export class CompanyCandidat {
  @PrimaryGeneratedColumn()
  id!: number;

  @Column({ name: 'company_id' })
  companyId!: number;

  @Column({ name: 'candidat_id' })
  candidatId!: number;

  @Column({ name: 'job_id', nullable: true })
  jobId!: number;

  @Column({ default: 'pending' })
  status!: string;

  @Column({ name: 'match_score', default: 0 })
  matchScore!: number;

  @CreateDateColumn({ name: 'applied_at' })
  appliedAt!: Date;

  @ManyToOne(() => Entreprise)
  @JoinColumn({ name: 'company_id' })
  company!: Entreprise;

  @ManyToOne(() => Candidat)
  @JoinColumn({ name: 'candidat_id' })
  candidat!: Candidat;

  @ManyToOne(() => Offreemploi)
  @JoinColumn({ name: 'job_id' })
  job!: Offreemploi;
}