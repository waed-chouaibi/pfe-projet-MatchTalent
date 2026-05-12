import {
  Injectable,
  Logger,
  InternalServerErrorException,
  ServiceUnavailableException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { ConfigService } from '@nestjs/config';
import { HttpService } from '@nestjs/axios';
import { firstValueFrom } from 'rxjs';

import { AiScore } from './entities/ai-score.entity';
import { RequestAiScoreDto } from './dto/request-ai-score.dto';
import { AiScoreResponseDto } from './dto/ai-score-response.dto';

@Injectable()
export class AiScoreService {
  private readonly logger = new Logger(AiScoreService.name);
  private readonly pythonBaseUrl: string;

  constructor(
    @InjectRepository(AiScore)
    private readonly aiScoreRepo: Repository<AiScore>,
    private readonly httpService: HttpService,
    private readonly configService: ConfigService,
  ) {
    // Reads AI_SERVICE_URL from .env, defaults to the local Python server
    this.pythonBaseUrl =
      this.configService.get<string>('AI_SERVICE_URL') ??
      'http://127.0.0.1:8005';
  }

  // ── Compute (proxy to Python) + persist ─────────────────────────────────────
  async computeAndSave(
    candidatId: number,
    dto: RequestAiScoreDto,
  ): Promise<AiScoreResponseDto> {
    // 1. Call Python /profile-score
    let pythonResult: AiScoreResponseDto;
    try {
      const response = await firstValueFrom(
        this.httpService.post<AiScoreResponseDto>(
          `${this.pythonBaseUrl}/profile-score`,
          dto,
          { headers: { 'Content-Type': 'application/json' }, timeout: 15_000 },
        ),
      );
      pythonResult = response.data;
    } catch (err: unknown) {
      this.logger.error('Python AI service unreachable', (err as any)?.message);
      throw new ServiceUnavailableException(
        'AI scoring service is unavailable. Make sure the Python backend is running.',
      );
    }

    // 2. Persist / upsert in DB (one row per candidate; overwrite on refresh)
    try {
      let record = await this.aiScoreRepo.findOne({ where: { candidatId } });
      if (!record) {
        record = this.aiScoreRepo.create({ candidatId });
      }

      record.overallScore        = pythonResult.overall_score;
      record.completenessScore   = pythonResult.section_scores?.completeness ?? 0;
      record.skillsScore         = pythonResult.section_scores?.skills ?? 0;
      record.experienceScore     = pythonResult.section_scores?.experience ?? 0;
      record.educationScore      = pythonResult.section_scores?.education ?? 0;
      record.matchedJobs         = pythonResult.matched_jobs ?? [];
      record.tips                = pythonResult.tips ?? [];
      record.skillsFound         = pythonResult.skills_found ?? [];
      record.completenessFields  = pythonResult.completeness_fields ?? {};

      const saved = await this.aiScoreRepo.save(record);
      return { ...pythonResult, savedId: saved.id };
    } catch (err: unknown) {
      this.logger.error('Failed to persist AI score', (err as any)?.message);
      // Return result even if DB write failed — don't block the user
      return pythonResult;
    }
  }

  // ── Return latest cached score from DB (no Python call) ───────────────────
  async getLatest(candidatId: number): Promise<AiScoreResponseDto | null> {
    const record = await this.aiScoreRepo.findOne({
      where: { candidatId },
      order: { updatedAt: 'DESC' },
    });

    if (!record) return null;

    return {
      overall_score: record.overallScore,
      section_scores: {
        completeness: record.completenessScore,
        skills:       record.skillsScore,
        experience:   record.experienceScore,
        education:    record.educationScore,
      },
      completeness_fields: record.completenessFields ?? {},
      skills_found:  record.skillsFound ?? [],
      matched_jobs:  record.matchedJobs as any[] ?? [],
      tips:          record.tips ?? [],
      savedId:       record.id,
    };
  }

  // ── History: all past score rows for a candidate ──────────────────────────
  async getHistory(candidatId: number): Promise<AiScore[]> {
    return this.aiScoreRepo.find({
      where: { candidatId },
      order: { createdAt: 'DESC' },
      take: 20,
    });
  }

  // ── Admin / stats: leaderboard of top profiles by score ──────────────────
  async getTopProfiles(limit = 10): Promise<AiScore[]> {
    return this.aiScoreRepo.find({
      order: { overallScore: 'DESC' },
      take: limit,
    });
  }
}


