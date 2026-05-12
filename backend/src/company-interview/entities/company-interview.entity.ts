// src/company-interview/entities/company-interview.entity.ts
import { Entity, PrimaryGeneratedColumn, Column, CreateDateColumn, UpdateDateColumn, ManyToOne, JoinColumn } from 'typeorm';
import { Entreprise } from '../../entreprise/entities/entreprise.entity';
import { Candidat } from '../../candidat/entities/candidat.entity';
import { Offreemploi } from '../../offreemploi/entities/offreemploi.entity';

export enum InterviewType {
  VIDEO_CALL = "Video Call",
  IN_PERSON = "In Person",
  PHONE = "Phone"
}

export enum InterviewStatus {
  SCHEDULED = "scheduled",
  COMPLETED = "completed",
  CANCELLED = "cancelled"
}

@Entity('company_interviews')
export class CompanyInterview {
  @PrimaryGeneratedColumn()
  id!: number;

  @Column({ name: 'company_id' })
  companyId!: number;

  @Column({ name: 'candidate_id' })
  candidateId!: number;

  @Column({ name: 'job_id', nullable: true })
  jobId!: number;

  @Column({ name: 'candidate_name' })
  candidateName!: string;

  @Column()
  position!: string;

  @Column({ type: 'date' })
  date!: Date;

  @Column()
  time!: string;

  @Column({ type: 'varchar' })
  type!: InterviewType;

  @Column({ name: 'meeting_link', nullable: true })
  meetingLink!: string;

  @Column({ nullable: true })
  location!: string;

  @Column({ default: InterviewStatus.SCHEDULED })
  status!: InterviewStatus;

  @Column({ name: 'match_score', default: 0 })
  matchScore!: number;

  @CreateDateColumn({ name: 'created_at' })
  createdAt!: Date;

  @UpdateDateColumn({ name: 'updated_at' })
  updatedAt!: Date;

  @ManyToOne(() => Entreprise)
  @JoinColumn({ name: 'company_id' })
  company!: Entreprise;

  @ManyToOne(() => Candidat)
  @JoinColumn({ name: 'candidate_id' })
  candidate!: Candidat;

  @ManyToOne(() => Offreemploi)
  @JoinColumn({ name: 'job_id' })
  job!: Offreemploi;
}