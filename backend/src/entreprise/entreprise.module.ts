// src/entreprise/entreprise.module.ts - COMPLETE CORRECTED VERSION
import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { EntrepriseService } from './entreprise.service';
import { EntrepriseController } from './entreprise.controller';
import { EntrepriseOldController } from './entreprise-old.controller';
import { Entreprise } from './entities/entreprise.entity';
import { Notification } from '../notification/entities/notification.entity';
import { Conversation } from '../conversation/entities/conversation.entity';
import { Offreemploi } from '../offreemploi/entities/offreemploi.entity';
import { CompanyCandidatsModule } from '../company-candidats/company-candidats.module';

// FIX #4: APP_GUARD was registered here, making it global across the ENTIRE app.
// Guards should either be applied per-controller with @UseGuards() (already done in
// EntrepriseController) or registered once in AppModule if you want them truly global.
// Removed AccessTokenGuard and RolesGuard APP_GUARD providers from this feature module.

@Module({
  imports: [
    TypeOrmModule.forFeature([Entreprise, Notification, Conversation, Offreemploi]),
    CompanyCandidatsModule,
  ],
  controllers: [
    EntrepriseController,
    EntrepriseOldController,
  ],
  providers: [
    EntrepriseService,
  ],
  exports: [EntrepriseService],
})
export class EntrepriseModule {}