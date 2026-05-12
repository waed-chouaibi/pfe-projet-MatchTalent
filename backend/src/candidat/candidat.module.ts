// src/candidat/candidat.module.ts - COMPLETE CORRECTED VERSION
import { Module } from '@nestjs/common';
import { CandidatService } from './candidat.service';
import { CandidatController } from './candidat.controller';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Candidat } from './entities/candidat.entity';
import { Conversation } from '../conversation/entities/conversation.entity';
import { Condidature } from '../condidature/entities/condidature.entity';
import { Notification } from '../notification/entities/notification.entity';
import { Cv } from '../cv/entities/cv.entity';
import { Certification } from '../certification/entities/certification.entity';
import { Experience } from '../experience/entities/experience.entity';
import { Competence } from '../competence/entities/competence.entity';
import { CvService } from '../cv/cv.service';

@Module({
  imports: [
    TypeOrmModule.forFeature([
      Candidat, 
      Conversation, 
      Condidature, 
      Notification, 
      Cv, 
      Certification, 
      Experience, 
      Competence
    ])
  ],
  controllers: [CandidatController],
  providers: [CandidatService, CvService],
  exports: [CandidatService],
})
export class CandidatModule {}