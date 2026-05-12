import { IsString } from 'class-validator';

export class ChatQuestionDto {
  @IsString()
  user_question!: string;
}

export class MatchSkillsDto {
  @IsString()
  skills!: string;
}

export class ChatbotResponseDto {
  type!: 'faq' | 'matching' | 'both';
  answer?: string;
  jobs?: object[];
  skills_found?: string[];
}