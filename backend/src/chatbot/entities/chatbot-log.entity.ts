import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
} from 'typeorm';

/** Stores each chatbot exchange for analytics / replay */
@Entity('chatbot_logs')
export class ChatbotLog {
  @PrimaryGeneratedColumn()
  id!: number;

  /** null = anonymous user */
  @Column({ nullable: true, type: 'int' })
  userId!: number | null;

  @Column({ type: 'text' })
  question!: string;

  /** "faq" | "matching" | "both" */
  @Column({ length: 20, default: 'faq' })
  type!: string;

  @Column({ type: 'text', nullable: true })
  answer!: string | null;

  /** JSON: matched jobs array (nullable) */
  @Column({ type: 'simple-json', nullable: true })
  jobs!: object[] | null;

  /** JSON: skills detected (nullable) */
  @Column({ type: 'simple-json', nullable: true })
  skillsFound!: string[] | null;

  @CreateDateColumn()
  createdAt!: Date;
}

