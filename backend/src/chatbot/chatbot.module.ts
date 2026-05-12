import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { HttpModule } from '@nestjs/axios';
import { ConfigModule } from '@nestjs/config';
import { MulterModule } from '@nestjs/platform-express';
import { memoryStorage } from 'multer';


import { ChatbotService } from './chatbot.service';
import { ChatbotController } from './chatbot.controller';
import { ChatbotLog } from './entities/chatbot-log.entity';

@Module({
  imports: [
    TypeOrmModule.forFeature([ChatbotLog]),
    HttpModule.register({ timeout: 20_000, maxRedirects: 3 }),
    ConfigModule,
    // Store uploaded CVs in memory (no disk write needed — we forward to Python)
    MulterModule.register({ storage: memoryStorage() }),
  ],
  controllers: [ChatbotController],
  providers: [ChatbotService],
  exports: [ChatbotService],
})
export class ChatbotModule {}


