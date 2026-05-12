import { Entity, Column, PrimaryGeneratedColumn, CreateDateColumn, UpdateDateColumn, Index } from 'typeorm';

@Entity('recently_viewed')
export class Recentlyviwe {
  @PrimaryGeneratedColumn()
  id!: number;

  @Column({ name: 'job_id' })
  @Index()
  jobId!: number;

  @Column()
  title!: string;

  @Column()
  company!: string;

  @Column()
  location!: string;

  @Column()
  type!: string;

  @Column({ nullable: true })
  salary!: string;

  @Column({ nullable: true })
  logo!: string;

  @Column({ name: 'user_id', nullable: true, type: 'int' })
  @Index()
  userId!: number | null; // Make this nullable

  @Column({ name: 'viewed_at', type: 'timestamp', default: () => 'CURRENT_TIMESTAMP' })
  viewedAt!: Date;

  @CreateDateColumn({ name: 'created_at' })
  createdAt!: Date;

  @UpdateDateColumn({ name: 'updated_at' })
  updatedAt!: Date;
}