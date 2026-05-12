import { Candidat } from "../../candidat/entities/candidat.entity";
import {
  Column,
  Entity,
  JoinColumn,
  OneToOne,
  PrimaryGeneratedColumn,
  CreateDateColumn,
  UpdateDateColumn,
} from "typeorm";

@Entity("Cv")
export class Cv {
  @PrimaryGeneratedColumn()
  id!: number;

  @Column({ nullable: true, default: "" })
  cvPDF!: string;

  @CreateDateColumn({ name: "date_creation" })
  dateCreation!: Date;

  @UpdateDateColumn({ name: "date_derniere_modification" })
  dateDerniereModification!: Date;

  @Column({ type: "text", nullable: true, name: "context_re" })
  contextRe!: string | null;

  @Column({ type: "text", nullable: true })
  exigences!: string | null;

  @Column({ type: "text", nullable: true, name: "html_content" })
  htmlContent!: string | null;

  @OneToOne(() => Candidat, (candidat) => candidat.cv, {
    onDelete: "CASCADE",
    nullable: true,
  })
  @JoinColumn()
  candidat!: Candidat | null;
}