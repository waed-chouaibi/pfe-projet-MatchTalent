import { Candidat } from "../../candidat/entities/candidat.entity";
import { Column, Entity, JoinColumn, ManyToOne, PrimaryGeneratedColumn } from "typeorm";

@Entity("Experience")
export class Experience {
    @PrimaryGeneratedColumn()
    id!: number;

    @Column()
    poste!: string;

    @Column()
    entreprise!: string;

    @Column()
    dateDebut!: Date;

    @Column()
    dateFin!: Date;

    @Column()
    description!: string;

    @ManyToOne(() => Candidat, candidat => candidat.experience, {
        onDelete: 'CASCADE'
    })
    @JoinColumn()
    candidat!: Candidat;
}