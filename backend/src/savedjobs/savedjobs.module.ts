// src/savedjobs/savedjobs.module.ts
import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { SavedjobsService } from './savedjobs.service';
import { SavedjobsController } from './savedjobs.controller';
import { SavedJob } from './entities/savedjob.entity';
import { Offreemploi } from '../offreemploi/entities/offreemploi.entity';
import { Candidat } from '../candidat/entities/candidat.entity';

@Module({
  imports: [TypeOrmModule.forFeature([SavedJob, Offreemploi, Candidat])],
  controllers: [SavedjobsController],
  providers: [SavedjobsService],
  exports: [SavedjobsService]
})
export class SavedjobsModule {}