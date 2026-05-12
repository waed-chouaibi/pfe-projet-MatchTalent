// backend/src/administrateur/administrateur.module.ts

import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { JwtModule } from '@nestjs/jwt';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { AdministrateurService } from './administrateur.service';
import { AdministrateurController } from './administrateur.controller';
import { Administrateur } from './entities/administrateur.entity';
import { Offreemploi } from '../offreemploi/entities/offreemploi.entity';
import { Utilisateur } from '../utilisateur/entities/utilisateur.entity';

@Module({
  imports: [
    TypeOrmModule.forFeature([Administrateur, Offreemploi, Utilisateur]),
    JwtModule.registerAsync({
      imports: [ConfigModule],
      inject: [ConfigService],
      useFactory: async (configService: ConfigService) => ({
        secret: configService.get<string>('JWT_ACCESS_SECRET'),
        signOptions: { expiresIn: '15m' },
      }),
    }),
  ],
  controllers: [AdministrateurController],
  providers: [AdministrateurService],
  exports: [AdministrateurService, TypeOrmModule],  // ✅ ADD TypeOrmModule to exports
})
export class AdministrateurModule {}