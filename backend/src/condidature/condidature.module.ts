// src/condidature/condidature.module.ts - COMPLETE CORRECTED VERSION
import { Module } from '@nestjs/common';
import { CondidatureService } from './condidature.service';
import { CondidatureController } from './condidature.controller';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Condidature } from './entities/condidature.entity';
import { Offreemploi } from '../offreemploi/entities/offreemploi.entity';
import { Candidat } from '../candidat/entities/candidat.entity';

@Module({
  imports: [
    TypeOrmModule.forFeature([Condidature, Offreemploi, Candidat])
  ],
  controllers: [CondidatureController],
  providers: [CondidatureService],
  exports: [CondidatureService],
})
export class CondidatureModule {}