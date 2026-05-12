import {
  Injectable,
  Logger,
  ServiceUnavailableException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { HttpService } from '@nestjs/axios';
import { ConfigService } from '@nestjs/config';
import { firstValueFrom } from 'rxjs';
// ✅ Fix: use require-style import so FormData is constructable in Node.js
// eslint-disable-next-line @typescript-eslint/no-var-requires
const FormData = require('form-data') as typeof import('form-data');

import { ChatbotLog } from './entities/chatbot-log.entity';
import { ChatbotResponseDto } from './dto/chatbot.dto';

@Injectable()
export class ChatbotService {
  private readonly logger = new Logger(ChatbotService.name);
  private readonly baseUrl: string;

  constructor(
    @InjectRepository(ChatbotLog)
    private readonly logRepo: Repository<ChatbotLog>,
    private readonly httpService: HttpService,
    private readonly configService: ConfigService,
  ) {
    this.baseUrl =
      this.configService.get<string>('AI_SERVICE_URL') ?? 'http://127.0.0.1:8005';
  }

  // ── FAQ / matching via text ────────────────────────────────────────────────
  async chat(
    question: string,
    userId?: number,
  ): Promise<ChatbotResponseDto> {
    const form = new FormData();
    form.append('user_question', question);

    let data: ChatbotResponseDto;
    try {
      const res = await firstValueFrom(
        this.httpService.post<ChatbotResponseDto>(
          `${this.baseUrl}/chat`,
          form,
          { headers: form.getHeaders(), timeout: 20_000 },
        ),
      );
      data = res.data;
    } catch (err: unknown) {
      this.logger.error('Python /chat unreachable', (err as any)?.message);
      throw new ServiceUnavailableException('Chatbot service is unavailable.');
    }

    await this.saveLog({ userId, question, data });
    return data;
  }

  // ── Match skills directly ──────────────────────────────────────────────────
  async matchSkills(
    skills: string,
    userId?: number,
  ): Promise<ChatbotResponseDto> {
    const form = new FormData();
    form.append('skills', skills);

    let data: ChatbotResponseDto;
    try {
      const res = await firstValueFrom(
        this.httpService.post<ChatbotResponseDto>(
          `${this.baseUrl}/match-skills`,
          form,
          { headers: form.getHeaders(), timeout: 15_000 },
        ),
      );
      data = res.data;
    } catch (err: unknown) {
      this.logger.error('Python /match-skills unreachable', (err as any)?.message);
      throw new ServiceUnavailableException('Chatbot service is unavailable.');
    }

    await this.saveLog({ userId, question: skills, data });
    return data;
  }

  // ── CV upload → matching ──────────────────────────────────────────────────
  async matchCv(
    fileBuffer: Buffer,
    originalName: string,
    userId?: number,
  ): Promise<ChatbotResponseDto> {
    const form = new FormData();
    form.append('cv_file', fileBuffer, { filename: originalName, contentType: 'text/plain' });

    let data: ChatbotResponseDto;
    try {
      const res = await firstValueFrom(
        this.httpService.post<ChatbotResponseDto>(
          `${this.baseUrl}/match-cv`,
          form,
          { headers: form.getHeaders(), timeout: 20_000 },
        ),
      );
      data = res.data;
    } catch (err: unknown) {
      this.logger.error('Python /match-cv unreachable', (err as any)?.message);
      throw new ServiceUnavailableException('Chatbot service is unavailable.');
    }

    await this.saveLog({ userId, question: `[CV Upload] ${originalName}`, data });
    return data;
  }

  // ── Analytics ─────────────────────────────────────────────────────────────
  async getLogs(limit = 50): Promise<ChatbotLog[]> {
    return this.logRepo.find({ order: { createdAt: 'DESC' }, take: limit });
  }

  async getLogsForUser(userId: number): Promise<ChatbotLog[]> {
    return this.logRepo.find({
      where: { userId },
      order: { createdAt: 'DESC' },
      take: 30,
    });
  }

  // ── Internal ──────────────────────────────────────────────────────────────
  private async saveLog({
    userId,
    question,
    data,
  }: {
    userId?: number;
    question: string;
    data: ChatbotResponseDto;
  }): Promise<void> {
    try {
      // ✅ Fix: build a plain object that matches ChatbotLog columns, then save directly
      const log = this.logRepo.create({
        userId:      userId ?? null,
        question,
        type:        data.type ?? 'faq',
        answer:      data.answer ?? null,
        jobs:        data.jobs ?? [],
        skillsFound: data.skills_found ?? [],
      } as Partial<ChatbotLog>);
      await this.logRepo.save(log);
    } catch (e: unknown) {
      // Never crash the API because of log failure
      this.logger.warn('Could not save chatbot log', (e as any)?.message);
    }
  }
}

