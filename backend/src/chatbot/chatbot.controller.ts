import {
  Controller,
  Post,
  Get,
  Body,
  UseGuards,
  UseInterceptors,
  UploadedFile,
  ParseFilePipe,
  MaxFileSizeValidator,
  HttpCode,
  HttpStatus,
  Optional,
} from '@nestjs/common';
import { FileInterceptor } from '@nestjs/platform-express';
import { ChatbotService } from './chatbot.service';
import { ChatQuestionDto, MatchSkillsDto, ChatbotResponseDto } from './dto/chatbot.dto';
import { AccessTokenGuard } from '../common/guards/accessToken.guard';
import { GetCurrentUserId } from '../common/decorators/getCurrentUserId.decorator';
import { Public } from '../common/decorators/public.decorator';

@Controller('chatbot')
export class ChatbotController {
  constructor(private readonly chatbotService: ChatbotService) {}

  /**
   * POST /chatbot/chat
   * Public: works for anonymous users too (userId optional).
   * Accepts a JSON body { user_question: string }.
   */
  @Public()
  @Post('chat')
  @HttpCode(HttpStatus.OK)
  async chat(
    @Body() dto: ChatQuestionDto,
    @GetCurrentUserId() userId?: number,
  ): Promise<ChatbotResponseDto> {
    return this.chatbotService.chat(dto.user_question, userId);
  }

  /**
   * POST /chatbot/match-skills
   * Public. Body: { skills: "python react nodejs" }
   */
  @Public()
  @Post('match-skills')
  @HttpCode(HttpStatus.OK)
  async matchSkills(
    @Body() dto: MatchSkillsDto,
    @GetCurrentUserId() userId?: number,
  ): Promise<ChatbotResponseDto> {
    return this.chatbotService.matchSkills(dto.skills, userId);
  }

  /**
   * POST /chatbot/match-cv
   * Public. Multipart: field "cv_file" (.txt or .pdf text CV).
   */
  @Public()
  @Post('match-cv')
  @HttpCode(HttpStatus.OK)
  @UseInterceptors(FileInterceptor('cv_file'))
  async matchCv(
    @UploadedFile(
      new ParseFilePipe({
        validators: [
          new MaxFileSizeValidator({ maxSize: 5 * 1024 * 1024 }), // 5 MB
        ],
        fileIsRequired: true,
      }),
    )
    file: Express.Multer.File,
    @GetCurrentUserId() userId?: number,
  ): Promise<ChatbotResponseDto> {
    return this.chatbotService.matchCv(file.buffer, file.originalname, userId);
  }

  /**
   * GET /chatbot/logs
   * Authenticated: returns this user's chat history.
   */
  @UseGuards(AccessTokenGuard)
  @Get('logs')
  async myLogs(@GetCurrentUserId() userId: number) {
    return this.chatbotService.getLogsForUser(userId);
  }

  /**
   * GET /chatbot/logs/all
   * Admin route: all logs (add RolesGuard if needed).
   */
  @UseGuards(AccessTokenGuard)
  @Get('logs/all')
  async allLogs() {
    return this.chatbotService.getLogs(100);
  }
}



