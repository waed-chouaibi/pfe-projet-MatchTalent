// src/reports/reports.module.ts
import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { ReportsController } from './reports.controller';
import { ReportsService } from './reports.service';
import { Report } from './entities/report.entity';
import { UtilisateurModule } from '../utilisateur/utilisateur.module';
import { EntrepriseModule } from '../entreprise/entreprise.module';
import { OffreemploiModule } from '../offreemploi/offreemploi.module';
import { CondidatureModule } from '../condidature/condidature.module';

@Module({
  imports: [
    TypeOrmModule.forFeature([Report]),
    UtilisateurModule,
    EntrepriseModule,
    OffreemploiModule,
    CondidatureModule,
  ],
  controllers: [ReportsController],
  providers: [ReportsService],
  exports: [ReportsService],
})
export class ReportsModule {}