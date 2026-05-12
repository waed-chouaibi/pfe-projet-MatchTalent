import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  ManyToOne,
  JoinColumn,
  CreateDateColumn,
  UpdateDateColumn,
} from 'typeorm';

@Entity('ai_scores')
export class AiScore {
  @PrimaryGeneratedColumn()
  id!: number;

  @Column({ name: 'candidat_id' })
  candidatId!: number;

  @Column({ type: 'int' })
  overallScore!: number;

  @Column({ type: 'int', default: 0 })
  completenessScore!: number;

  @Column({ type: 'int', default: 0 })
  skillsScore!: number;

  @Column({ type: 'int', default: 0 })
  experienceScore!: number;

  @Column({ type: 'int', default: 0 })
  educationScore!: number;

  /** JSON array of matched job objects returned by the Python service */
  @Column({ type: 'simple-json', nullable: true })
  matchedJobs!: object[];

  /** JSON array of improvement tips */
  @Column({ type: 'simple-json', nullable: true })
  tips!: string[];

  /** JSON array of skills detected by the Python engine */
  @Column({ type: 'simple-json', nullable: true })
  skillsFound!: string[];

  /** Raw checklist: { Name: true, Title: false, ... } */
  @Column({ type: 'simple-json', nullable: true })
  completenessFields!: Record<string, boolean>;

  @CreateDateColumn()
  createdAt!: Date;

  @UpdateDateColumn()
  updatedAt!: Date;
}

