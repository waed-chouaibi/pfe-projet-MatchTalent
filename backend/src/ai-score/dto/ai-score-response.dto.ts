export class SectionScoresDto {
  completeness!: number;
  skills!: number;
  experience!: number;
  education!: number;
}

export class MatchedJobDto {
  id!: number;
  title!: string;
  company!: string;
  location!: string;
  contract!: string;
  score!: number;
  matched_skills!: string[];
  description?: string;
  experience?: string;
}

export class AiScoreResponseDto {
  overall_score!: number;
  section_scores!: SectionScoresDto;
  completeness_fields!: Record<string, boolean>;
  skills_found!: string[];
  matched_jobs!: MatchedJobDto[];
  tips!: string[];
  savedId?: number;
}