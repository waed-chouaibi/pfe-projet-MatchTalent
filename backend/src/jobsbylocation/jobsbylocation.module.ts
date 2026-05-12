// src/jobsbylocation/jobsbylocation.module.ts
import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { JobsbylocationService } from './jobsbylocation.service';
import { JobsbylocationController } from './jobsbylocation.controller';
import { Offreemploi } from '../offreemploi/entities/offreemploi.entity';
import { GeolocationModule } from '../geolocation/geolocation.module';

@Module({
  imports: [TypeOrmModule.forFeature([Offreemploi]), GeolocationModule],
  controllers: [JobsbylocationController],
  providers: [JobsbylocationService],
  exports: [JobsbylocationService],
})
export class JobsbylocationModule {}