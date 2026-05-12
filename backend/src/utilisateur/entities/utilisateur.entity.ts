import { BeforeInsert, BeforeUpdate, Column, Entity, PrimaryGeneratedColumn, TableInheritance, Index, OneToOne } from "typeorm";
import * as bcrypt from 'bcryptjs';
import { Settings } from '../../settings/entities/settings.entity';

@Entity("utilisateur")
@TableInheritance({ column: { type: "varchar", name: "role" } })
export class Utilisateur {
    @PrimaryGeneratedColumn()
    id!: number;

    @Column()
    nom!: string;

    @Column()
    prenom!: string;

    @Column({ unique: true })
    @Index()
    email!: string;

    @Column()
    password!: string;

    @Column()
    dateInscription!: Date;

    @Column()
    telephone!: string;

    @Column()
    role!: string;

    @Column({ nullable: true, type: "varchar" })
    refreshToken!: string | null;

    @Column({ nullable: true })
    ville!: string;

    @Column({ nullable: true })
    niveauEtudes!: string;

    @Column({ nullable: true, type: "int" })
    anneeExperience!: number;

    @Column({ nullable: true })
    imageURL!: string;

    @Column({ nullable: true })
    nomEntreprise!: string;

    @Column({ nullable: true })
    secteurActivite!: string;

    @Column({ nullable: true })
    taille!: string;

    @Column({ type: 'decimal', precision: 10, scale: 7, nullable: true })
    latitude!: number;

    @Column({ type: 'decimal', precision: 10, scale: 7, nullable: true })
    longitude!: number;

    @Column({ nullable: true })
    country!: string;

    // ✅ ADD THIS FIELD FOR STRIPE
    @Column({ name: 'stripe_customer_id', nullable: true, type: 'varchar' })
    stripeCustomerId!: string;

    @OneToOne(() => Settings, settings => settings.utilisateur)
    settings!: Settings;

    private isPasswordHashed(password: string): boolean {
        return password.startsWith('$2b$') || password.startsWith('$2a$') || password.startsWith('$2y$');
    }

    @BeforeInsert()
    async hashPasswordOnInsert() {
        if (this.password && !this.isPasswordHashed(this.password)) {
            this.password = await bcrypt.hash(this.password, 10);
        }
    }

    @BeforeUpdate()
    async hashPasswordOnUpdate() {
        if (this.password && !this.isPasswordHashed(this.password)) {
            this.password = await bcrypt.hash(this.password, 10);
        }
    }
}

