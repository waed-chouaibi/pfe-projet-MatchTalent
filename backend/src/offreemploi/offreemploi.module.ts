// src/offreemploi/offreemploi.module.ts
import { Module } from '@nestjs/common';
import { OffreemploiService } from './offreemploi.service';
import { OffreemploiController } from './offreemploi.controller';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Offreemploi } from './entities/offreemploi.entity';
import { Entreprise } from '../entreprise/entities/entreprise.entity';

@Module({
  imports: [TypeOrmModule.forFeature([Offreemploi, Entreprise])],
  controllers: [OffreemploiController],
  providers: [OffreemploiService],
  exports: [OffreemploiService],
})
export class OffreemploiModule {}