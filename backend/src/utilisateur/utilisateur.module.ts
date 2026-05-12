import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { UtilisateurService } from './utilisateur.service';
import { UtilisateurController } from './utilisateur.controller';
import { Utilisateur } from './entities/utilisateur.entity';
import { Entreprise } from '../entreprise/entities/entreprise.entity';
import { Administrateur } from '../administrateur/entities/administrateur.entity';
import { Candidat } from '../candidat/entities/candidat.entity';

@Module({
    imports: [TypeOrmModule.forFeature([Utilisateur, Entreprise, Administrateur, Candidat])],
    controllers: [UtilisateurController],
    providers: [UtilisateurService],
    exports: [UtilisateurService],
})
export class UtilisateurModule {}