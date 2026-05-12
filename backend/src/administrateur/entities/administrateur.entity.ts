import { Offreemploi } from "../../offreemploi/entities/offreemploi.entity";
import { Utilisateur } from "../../utilisateur/entities/utilisateur.entity";
import { BeforeInsert, BeforeUpdate, ChildEntity, Column, OneToMany, PrimaryColumn } from "typeorm";
import * as bcrypt from 'bcryptjs';

@ChildEntity("administrateur")
export class Administrateur extends Utilisateur {
  @PrimaryColumn()
  id!: number;

  @Column()
  email!: string;

  @Column()
  password!: string;

  @Column({ nullable: true, type: "varchar" })
  refreshToken!: string | null;

  @Column({ type: 'enum', enum: ['admin', 'super_admin'], default: 'admin' })
  adminRole!: 'admin' | 'super_admin';

  @Column({ type: 'boolean', default: true })
  isActive!: boolean;

  @Column({ type: 'timestamp', nullable: true })
  lastLoginAt!: Date;

  @Column({ type: 'jsonb', nullable: true })
  permissions!: string[];

  @BeforeInsert()
  @BeforeUpdate()
  async hashPassword() {
    if (this.password && !this.password.startsWith("$2b$")) {
      this.password = await bcrypt.hash(this.password, 10);
    }
  }

  @OneToMany(() => Offreemploi, offreemploi => offreemploi.administrateur, {
    cascade: true
  })
  offreemplois!: Offreemploi[];
}

