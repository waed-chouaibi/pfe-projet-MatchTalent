// candidat-dashboard/candidat-dashboard.module.ts
import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { CandidatDashboardService } from './candidat-dashboard.service';
import { CandidatDashboardController } from './candidat-dashboard.controller';
import { Candidat } from '../candidat/entities/candidat.entity';
import { Condidature } from '../condidature/entities/condidature.entity';
import { Offreemploi } from '../offreemploi/entities/offreemploi.entity';
import { Competence } from '../competence/entities/competence.entity';
import { Experience } from '../experience/entities/experience.entity';
import { Formation } from '../formation/entities/formation.entity';

@Module({
  imports: [
    TypeOrmModule.forFeature([Candidat, Condidature, Offreemploi, Competence, Experience, Formation])
  ],
  controllers: [CandidatDashboardController],
  providers: [CandidatDashboardService],
  exports: [CandidatDashboardService],
})
export class CandidatDashboardModule {}