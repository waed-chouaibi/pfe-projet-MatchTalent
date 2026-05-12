// src/reports/entities/report.entity.ts
import { 
  Entity, 
  Column, 
  PrimaryGeneratedColumn, 
  CreateDateColumn,
  UpdateDateColumn,
  ManyToOne,
  JoinColumn
} from 'typeorm';
import { Administrateur } from '../../administrateur/entities/administrateur.entity';

export enum ReportType {
  USER_GROWTH = 'USER_GROWTH',
  COMPANY_GROWTH = 'COMPANY_GROWTH',
  JOB_TRENDS = 'JOB_TRENDS',
  APPLICATION_STATS = 'APPLICATION_STATS',
  REVENUE_ANALYSIS = 'REVENUE_ANALYSIS',
  PLATFORM_USAGE = 'PLATFORM_USAGE',
  MATCHING_EFFICIENCY = 'MATCHING_EFFICIENCY',
  CUSTOM = 'CUSTOM',
}

export enum ReportFormat {
  PDF = 'PDF',
  EXCEL = 'EXCEL',
  CSV = 'CSV',
  JSON = 'JSON',
}

export enum ReportStatus {
  PENDING = 'PENDING',
  PROCESSING = 'PROCESSING',
  COMPLETED = 'COMPLETED',
  FAILED = 'FAILED',
}

export enum ReportFrequency {
  ONE_TIME = 'ONE_TIME',
  DAILY = 'DAILY',
  WEEKLY = 'WEEKLY',
  MONTHLY = 'MONTHLY',
  QUARTERLY = 'QUARTERLY',
}

@Entity('reports')
export class Report {
  @PrimaryGeneratedColumn()
  id!: number;

  @Column()
  name!: string;

  @Column({ type: 'text', nullable: true })
  description!: string;

  @Column({ 
    type: 'enum', 
    enum: ReportType 
  })
  type!: ReportType;

  @Column({ 
    type: 'enum', 
    enum: ReportFormat,
    default: ReportFormat.PDF
  })
  format!: ReportFormat;

  @Column({ 
    type: 'enum', 
    enum: ReportStatus,
    default: ReportStatus.PENDING
  })
  status!: ReportStatus;

  @Column({ 
    type: 'enum', 
    enum: ReportFrequency,
    default: ReportFrequency.ONE_TIME
  })
  frequency!: ReportFrequency;

  @Column({ type: 'json', nullable: true })
  filters!: any;

  @Column({ type: 'json', nullable: true })
  configuration!: any;

  @Column({ name: 'file_url', nullable: true })
  fileUrl!: string;

  @Column({ name: 'file_size', nullable: true })
  fileSize!: number;

  @Column({ name: 'generated_by', nullable: true })
  generatedBy!: number;

  @ManyToOne(() => Administrateur)
  @JoinColumn({ name: 'generated_by' })
  generator!: Administrateur;

  @Column({ name: 'scheduled_at', nullable: true })
  scheduledAt!: Date;

  @Column({ name: 'generated_at', nullable: true })
  generatedAt!: Date;

  @Column({ type: 'text', nullable: true, name: 'error_message' })
  errorMessage!: string;

  @Column({ type: 'int', default: 0, name: 'download_count' })
  downloadCount!: number;

  @Column({ type: 'boolean', default: true, name: 'is_active' })
  isActive!: boolean;

  @CreateDateColumn({ name: 'created_at' })
  createdAt!: Date;

  @UpdateDateColumn({ name: 'updated_at' })
  updatedAt!: Date;
}