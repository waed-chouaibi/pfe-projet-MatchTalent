import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { HttpModule } from '@nestjs/axios';
import { ConfigModule } from '@nestjs/config';

import { AiScore } from './entities/ai-score.entity';
import { AiScoreService } from './ai-score.service';
import { AiScoreController } from './ai-score.controller';

@Module({
  imports: [
    TypeOrmModule.forFeature([AiScore]),
    // HttpModule is used to call the Python service
    HttpModule.register({
      timeout: 15_000,
      maxRedirects: 3,
    }),
    ConfigModule,
  ],
  controllers: [AiScoreController],
  providers: [AiScoreService],
  exports: [AiScoreService], // so ProfileService can inject it
})
export class AiScoreModule {}

