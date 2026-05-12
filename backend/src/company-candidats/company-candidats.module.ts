// src/company-candidats/company-candidats.module.ts
import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { CompanyCandidatsService } from './company-candidats.service';
import { CompanyCandidatsController } from './company-candidats.controller';
import { CompanyCandidat } from './entities/company-candidat.entity';
import { Entreprise } from '../entreprise/entities/entreprise.entity';
import { Candidat } from '../candidat/entities/candidat.entity';
import { Offreemploi } from '../offreemploi/entities/offreemploi.entity';

@Module({
  imports: [
    TypeOrmModule.forFeature([CompanyCandidat, Entreprise, Candidat, Offreemploi])
  ],
  controllers: [CompanyCandidatsController],
  providers: [CompanyCandidatsService],
  exports: [CompanyCandidatsService],
})
export class CompanyCandidatsModule {}