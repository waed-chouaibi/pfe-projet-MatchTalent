// notification.module.ts
import { Module } from '@nestjs/common';
import { NotificationService } from './notification.service';
import { NotificationController } from './notification.controller';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Notification } from './entities/notification.entity';
import { Entreprise } from '../entreprise/entities/entreprise.entity';
import { Candidat } from '../candidat/entities/candidat.entity';

@Module({
  imports: [TypeOrmModule.forFeature([Notification, Entreprise, Candidat])],
  controllers: [NotificationController],
  providers: [NotificationService],
  exports: [NotificationService], // export so other modules can push notifications
})
export class NotificationModule {}