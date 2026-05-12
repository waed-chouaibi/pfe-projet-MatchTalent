// src/app.module.ts - COMPLETE CORRECTED VERSION
import { Module } from '@nestjs/common';
import { APP_GUARD } from '@nestjs/core';
import { TypeOrmModule } from '@nestjs/typeorm';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { MailerModule } from '@nestjs-modules/mailer';

// Controllers & Services
import { AppController } from './app.controller';
import { AppService } from './app.service';

// Guards
import { AccessTokenGuard } from './common/guards/accessToken.guard';
import { RolesGuard } from './common/guards/roles.guard';

// Modules
import { UtilisateurModule } from './utilisateur/utilisateur.module';
import { EntrepriseModule } from './entreprise/entreprise.module';
import { ConversationModule } from './conversation/conversation.module';
import { OffreemploiModule } from './offreemploi/offreemploi.module';
import { CondidatureModule } from './condidature/condidature.module';
import { AdministrateurModule } from './administrateur/administrateur.module';
import { CandidatModule } from './candidat/candidat.module';
import { NotificationModule } from './notification/notification.module';
import { MessageModule } from './message/message.module';
import { CompetenceModule } from './competence/competence.module';
import { ExperienceModule } from './experience/experience.module';
import { FormationModule } from './formation/formation.module';
import { CertificationModule } from './certification/certification.module';
import { CvModule } from './cv/cv.module';
import { AuthModule } from './auth/auth.module';
import { CompanyDashboardModule } from './company-dashboard/company-dashboard.module';
import { CompanyJobsModule } from './company-jobs/company-jobs.module';
import { CompanyCandidatsModule } from './company-candidats/company-candidats.module';
import { CompanyInterviewModule } from './company-interview/company-interview.module';
import { CompanyAnalyticsModule } from './company-analytics/company-analytics.module';
import { CandidatDashboardModule } from './candidat-dashboard/candidat-dashboard.module';
import { JobsbylocationModule } from './jobsbylocation/jobsbylocation.module';
import { MyapplicationsModule } from './myapplications/myapplications.module';
import { SavedjobsModule } from './savedjobs/savedjobs.module';
import { RecentlyviwesModule } from './recentlyviwes/recentlyviwes.module';
import { RecommendationsModule } from './recommendations/recommendations.module';
import { GeolocationModule } from './geolocation/geolocation.module';
import { SettingsModule } from './settings/settings.module';
import { ProfileModule } from './profile/profile.module';
import { UploadModule } from './upload/upload.module';
//import { AuditLogModule } from './audit-log/audit-log.module';
import { ReportsModule } from './reports/reports.module';
import { AdminModule } from './admin/admin.module';
import { AiScoreModule } from './ai-score/ai-score.module';
import { ChatbotModule } from './chatbot/chatbot.module';

@Module({
  imports: [
    // Database Configuration
    TypeOrmModule.forRoot({
      type: "postgres",
      host: "localhost",
      port: 5432,
      username: "postgres",
      password: "waed",
      database: "pfe",
      autoLoadEntities: true,
      entities: [__dirname + "/**/*.entity{.ts,.js}"],
      synchronize: true, // Set to false in production
      logging: true,
    }),
    
    // Environment Configuration
    ConfigModule.forRoot({
      isGlobal: true,
    }),
    
    // Mail Configuration
    MailerModule.forRootAsync({
      imports: [ConfigModule],
      inject: [ConfigService],
      useFactory: async (configService: ConfigService) => ({
        transport: {
          host: configService.get<string>('MAIL_HOST', 'smtp.gmail.com'),
          port: configService.get<number>('MAIL_PORT', 587),
          secure: configService.get<string>('MAIL_SECURE') === 'true',
          auth: {
            user: configService.get<string>('MAIL_USER'),
            pass: configService.get<string>('MAIL_PASS'),
          },
          tls: {
            rejectUnauthorized: false
          },
        },
        defaults: {
          from: configService.get<string>('MAIL_FROM', 'noreply@talentmatch.com'),
        },
      }),
    }),
    
    // Feature Modules
    UtilisateurModule,
    EntrepriseModule,
    ConversationModule,
    OffreemploiModule,
    CondidatureModule,
    AdministrateurModule,
    CandidatModule,
    NotificationModule,
    MessageModule,
    CompetenceModule,
    ExperienceModule,
    FormationModule,
    CertificationModule,
    CvModule,
    AuthModule,
    CompanyDashboardModule,
    CompanyJobsModule,
    CompanyCandidatsModule,
    CompanyInterviewModule,
    CompanyAnalyticsModule,
    CandidatDashboardModule,
    JobsbylocationModule,
    MyapplicationsModule,
    SavedjobsModule,
    RecentlyviwesModule,
    RecommendationsModule,
    GeolocationModule,
    SettingsModule,
    ProfileModule,
    UploadModule,
    // AuditLogModule,
    ReportsModule,
    AdminModule,
    AiScoreModule,
    ChatbotModule,
  ],
  controllers: [AppController],
  providers: [
    AppService,
    // ✅ Make guards global but respect @Public() decorator
    {
      provide: APP_GUARD,
      useClass: AccessTokenGuard,
    },
    {
      provide: APP_GUARD,
      useClass: RolesGuard,
    },
  ],
})
export class AppModule {}