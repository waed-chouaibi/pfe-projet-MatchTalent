// src/company-jobs/company-jobs.module.ts
import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { CompanyJobsService } from './company-jobs.service';
import { CompanyJobsController } from './company-jobs.controller';
import { Offreemploi } from '../offreemploi/entities/offreemploi.entity';
import { Entreprise } from '../entreprise/entities/entreprise.entity';
import { Utilisateur } from '../utilisateur/entities/utilisateur.entity';

@Module({
  imports: [TypeOrmModule.forFeature([Offreemploi, Entreprise, Utilisateur])],
  controllers: [CompanyJobsController],
  providers: [CompanyJobsService],
  exports: [CompanyJobsService],
})
export class CompanyJobsModule {}

