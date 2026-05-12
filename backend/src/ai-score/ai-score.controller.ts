import {
  Controller,
  Post,
  Get,
  Body,
  Param,
  ParseIntPipe,
  UseGuards,
  HttpCode,
  HttpStatus,
} from '@nestjs/common';
import { AiScoreService } from './ai-score.service';
import { RequestAiScoreDto } from './dto/request-ai-score.dto';
import { AiScoreResponseDto } from './dto/ai-score-response.dto';
import { AccessTokenGuard } from '../common/guards/accessToken.guard';
import { GetCurrentUserId } from '../common/decorators/getCurrentUserId.decorator';

@Controller('ai-score')
@UseGuards(AccessTokenGuard)
export class AiScoreController {
  constructor(private readonly aiScoreService: AiScoreService) {}

  /**
   * POST /ai-score/compute
   * Body: RequestAiScoreDto (profile data from the frontend)
   * Calls Python service, persists the result, returns full score object.
   */
  @Post('compute')
  @HttpCode(HttpStatus.OK)
  async compute(
    @GetCurrentUserId() userId: number,
    @Body() dto: RequestAiScoreDto,
  ): Promise<AiScoreResponseDto> {
    return this.aiScoreService.computeAndSave(userId, dto);
  }

  /**
   * GET /ai-score/latest
   * Returns the last saved score for the authenticated candidate (no re-compute).
   */
  @Get('latest')
  async getLatest(
    @GetCurrentUserId() userId: number,
  ): Promise<AiScoreResponseDto | { message: string }> {
    const result = await this.aiScoreService.getLatest(userId);
    if (!result) {
      return { message: 'No score computed yet. POST /ai-score/compute first.' };
    }
    return result;
  }

  /**
   * GET /ai-score/history
   * Returns the last 20 score snapshots for the authenticated candidate.
   */
  @Get('history')
  async getHistory(@GetCurrentUserId() userId: number) {
    return this.aiScoreService.getHistory(userId);
  }

  /**
   * GET /ai-score/top
   * (Admin-level) Returns the top 10 candidates by overall score.
   * Add a RolesGuard here if you want to restrict to admins only.
   */
  @Get('top')
  async getTopProfiles() {
    return this.aiScoreService.getTopProfiles(10);
  }

  /**
   * POST /ai-score/compute/:candidatId
   * Admin can trigger a score computation for any candidate.
   */
  @Post('compute/:candidatId')
  @HttpCode(HttpStatus.OK)
  async computeForCandidat(
    @Param('candidatId', ParseIntPipe) candidatId: number,
    @Body() dto: RequestAiScoreDto,
  ): Promise<AiScoreResponseDto> {
    return this.aiScoreService.computeAndSave(candidatId, dto);
  }
}

