// company-dashboard/company-dashboard.module.ts
import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { CompanyDashboardService } from './company-dashboard.service';
import { CompanyDashboardController } from './company-dashboard.controller';
import { Entreprise } from '../entreprise/entities/entreprise.entity';
import { Offreemploi } from '../offreemploi/entities/offreemploi.entity';
import { Condidature } from '../condidature/entities/condidature.entity';
import { Candidat } from '../candidat/entities/candidat.entity';

@Module({
  imports: [
    TypeOrmModule.forFeature([Entreprise, Offreemploi, Condidature, Candidat])
  ],
  controllers: [CompanyDashboardController],
  providers: [CompanyDashboardService],
  exports: [CompanyDashboardService],
})
export class CompanyDashboardModule {}