// backend/src/admin/admin.module.ts

import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { AdminController } from './admin.controller';
import { AdminService } from './admin.service';
import { DashboardController } from './dashboard/dashboard.controller';
import { DashboardService } from './dashboard/dashboard.service';
import { AdminUsersController } from './users/admin-users.controller';
import { AdminUsersService } from './users/admin-users.service';
import { AdminCompaniesController } from './companies/admin-companies.controller';
import { AdminCompaniesService } from './companies/admin-companies.service';
import { AdminJobsController } from './jobs/admin-jobs.controller';
import { AdminJobsService } from './jobs/admin-jobs.service';
import { AdminApplicationsController } from './applications/admin-applications.controller';
import { AdminApplicationsService } from './applications/admin-applications.service';
import { StatisticsController } from './statistics/statistics.controller';
import { StatisticsService } from './statistics/statistics.service';
import { ProfileController } from './profile/profile.controller';
import { ProfileService } from './profile/profile.service';

// Import entities
import { Utilisateur } from '../utilisateur/entities/utilisateur.entity';
import { Entreprise } from '../entreprise/entities/entreprise.entity';
import { Offreemploi } from '../offreemploi/entities/offreemploi.entity';
import { Condidature } from '../condidature/entities/condidature.entity';
import { Administrateur } from '../administrateur/entities/administrateur.entity';

@Module({
  imports: [
    TypeOrmModule.forFeature([
      Utilisateur, 
      Entreprise, 
      Offreemploi, 
      Condidature,
      Administrateur,
    ]),
  ],
  controllers: [
    AdminController,
    DashboardController,
    AdminUsersController,
    AdminCompaniesController,
    AdminJobsController,
    AdminApplicationsController,
    StatisticsController,
    ProfileController,  // ✅ MAKE SURE THIS IS HERE
  ],
  providers: [
    AdminService,
    DashboardService,
    AdminUsersService,
    AdminCompaniesService,
    AdminJobsService,
    AdminApplicationsService,
    StatisticsService,
    ProfileService,  // ✅ MAKE SURE THIS IS HERE
  ],
})
export class AdminModule {}