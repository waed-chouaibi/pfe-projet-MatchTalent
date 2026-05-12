// src/audit-log/entities/audit-log.entity.ts - CORRECTED FOR POSTGRESQL
import { 
  Entity, 
  Column, 
  PrimaryGeneratedColumn, 
  CreateDateColumn, 
  Index,
  ManyToOne,
  JoinColumn
} from 'typeorm';
import { Administrateur } from '../../administrateur/entities/administrateur.entity';

export enum AuditAction {
  CREATE = 'CREATE',
  UPDATE = 'UPDATE',
  DELETE = 'DELETE',
  LOGIN = 'LOGIN',
  LOGOUT = 'LOGOUT',
  BAN = 'BAN',
  UNBAN = 'UNBAN',
  VERIFY = 'VERIFY',
  REJECT = 'REJECT',
  APPROVE = 'APPROVE',
  EXPORT = 'EXPORT',
  IMPORT = 'IMPORT',
  SETTINGS_CHANGE = 'SETTINGS_CHANGE',
  PERMISSION_CHANGE = 'PERMISSION_CHANGE',
}

export enum AuditEntityType {
  USER = 'USER',
  COMPANY = 'COMPANY',
  JOB = 'JOB',
  APPLICATION = 'APPLICATION',
  ADMIN = 'ADMIN',
  SETTINGS = 'SETTINGS',
  REPORT = 'REPORT',
  NOTIFICATION = 'NOTIFICATION',
}

@Entity('audit_logs')
@Index(['adminId', 'createdAt'])
@Index(['entityType', 'entityId'])
@Index(['action', 'createdAt'])
export class AuditLog {
  @PrimaryGeneratedColumn()
  id!: number;

  @Column({ name: 'admin_id', type: 'int' })  // ✅ Explicit type
  adminId!: number;

  @ManyToOne(() => Administrateur)
  @JoinColumn({ name: 'admin_id' })
  admin!: Administrateur;

  @Column({ 
    type: 'enum', 
    enum: AuditAction 
  })
  action!: AuditAction;

  @Column({ 
    type: 'enum', 
    enum: AuditEntityType,
    name: 'entity_type'
  })
  entityType!: AuditEntityType;

  @Column({ 
    name: 'entity_id', 
    type: 'int',           // ✅ Changed from object/number to explicit 'int'
    nullable: true 
  })
  entityId!: number | null;

  @Column({ 
    type: 'jsonb',         // ✅ Changed from 'json' to 'jsonb' for PostgreSQL
    nullable: true, 
    name: 'old_data' 
  })
  oldData!: any;

  @Column({ 
    type: 'jsonb',         // ✅ Changed from 'json' to 'jsonb' for PostgreSQL
    nullable: true, 
    name: 'new_data' 
  })
  newData!: any;

  @Column({ type: 'text', nullable: true })
  description!: string;

  @Column({ name: 'ip_address', type: 'varchar', nullable: true, length: 45 })
  ipAddress!: string;

  @Column({ name: 'user_agent', nullable: true, type: 'text' })
  userAgent!: string;

  @Column({ name: 'request_method', nullable: true, type: 'varchar', length: 10 })
  requestMethod!: string;

  @Column({ name: 'request_url', nullable: true, type: 'text' })
  requestUrl!: string;

  @Column({ type: 'int', nullable: true, name: 'duration_ms' })
  durationMs!: number;

  @Column({ type: 'boolean', default: false, name: 'is_error' })
  isError!: boolean;

  @Column({ type: 'text', nullable: true, name: 'error_message' })
  errorMessage!: string;

  @CreateDateColumn({ name: 'created_at', type: 'timestamp' })
  createdAt!: Date;
}