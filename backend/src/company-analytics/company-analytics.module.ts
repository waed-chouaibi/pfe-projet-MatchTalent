// src/company-analytics/company-analytics.module.ts
import { Module } from '@nestjs/common';
import { CompanyAnalyticsService } from './company-analytics.service';
import { CompanyAnalyticsController } from './company-analytics.controller';

@Module({
  controllers: [CompanyAnalyticsController],
  providers: [CompanyAnalyticsService],
  exports: [CompanyAnalyticsService],
})
export class CompanyAnalyticsModule {}