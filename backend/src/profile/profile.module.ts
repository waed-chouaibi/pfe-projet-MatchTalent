// src/profile/profile.module.ts
import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { ProfileService } from './profile.service';
import { ProfileController } from './profile.controller';
import { Utilisateur } from '../utilisateur/entities/utilisateur.entity';
import { Candidat } from '../candidat/entities/candidat.entity';
import { Entreprise } from '../entreprise/entities/entreprise.entity';
import { Competence } from '../competence/entities/competence.entity';
import { Experience } from '../experience/entities/experience.entity';
import { Formation } from '../formation/entities/formation.entity';
import { Certification } from '../certification/entities/certification.entity';

@Module({
  imports: [
    TypeOrmModule.forFeature([
      Utilisateur,
      Candidat,
      Entreprise,
      Competence,
      Experience,
      Formation,
      Certification,
    ]),
  ],
  controllers: [ProfileController],
  providers: [ProfileService],
  exports: [ProfileService],
})
export class ProfileModule {}