import {
  Injectable,
  InternalServerErrorException,
  NotFoundException,
} from "@nestjs/common";
import { InjectRepository } from "@nestjs/typeorm";
import { Repository } from "typeorm";
import { GoogleGenerativeAI } from "@google/generative-ai";
import { Cv } from "./entities/cv.entity";
import { CreateCvDto } from "./dto/create-cv.dto";
import { UpdateCvDto } from "./dto/update-cv.dto";
import { GenerateCvDto } from "./dto/generate-cv.dto";

@Injectable()
export class CvService {
  private readonly gemini: GoogleGenerativeAI;

  constructor(
    @InjectRepository(Cv)
    private readonly cvRepository: Repository<Cv>,
  ) {
    this.gemini = new GoogleGenerativeAI(process.env.GEMINI_API_KEY ?? "");
  }

  async create(createCvDto: CreateCvDto): Promise<Cv> {
    const newCv = this.cvRepository.create(createCvDto);
    return this.cvRepository.save(newCv);
  }

  async findAll(): Promise<Cv[]> {
    return this.cvRepository.find({
      order: { dateCreation: "DESC" },
      select: [
        "id",
        "contextRe",
        "exigences",
        "dateCreation",
        "dateDerniereModification",
        "cvPDF",
      ],
    });
  }

  async findOne(id: number): Promise<Cv> {
    const cv = await this.cvRepository.findOne({
      where: { id },
      relations: ["candidat"],
    });
    if (!cv) throw new NotFoundException("CV not found");
    return cv;
  }

  async findByCandidat(candidatId: number): Promise<Cv | null> {
    const cv = await this.cvRepository.findOne({
      where: { candidat: { id: candidatId } },
      relations: ["candidat"],
    });
    return cv ?? null;
  }

  async update(id: number, updateCvDto: UpdateCvDto): Promise<Cv> {
    const updateCv = await this.cvRepository.preload({ id, ...updateCvDto });
    if (!updateCv)
      throw new NotFoundException(`Cannot update CV with ID ${id}`);
    return this.cvRepository.save(updateCv);
  }

  async save(cv: Cv): Promise<Cv> {
    return this.cvRepository.save(cv);
  }

  async remove(id: number): Promise<number> {
    const cv = await this.cvRepository.findOneBy({ id });
    if (!cv) throw new NotFoundException("CV not found");
    await this.cvRepository.delete(id);
    return id;
  }

  async generateWithGemini(dto: GenerateCvDto): Promise<Cv> {
    const htmlContent = await this.callGemini(dto.contextRe, dto.exigences);

    let cv: Cv;
    if (dto.cvId !== undefined) {
      cv = await this.findOne(dto.cvId);
    } else {
      cv = this.cvRepository.create({ cvPDF: "" });
    }

    cv.contextRe = dto.contextRe;
    cv.exigences = dto.exigences;
    cv.htmlContent = htmlContent;

    if (dto.candidatId !== undefined) {
      cv.candidat = { id: dto.candidatId } as any;
    }

    return this.cvRepository.save(cv);
  }

  private async callGemini(
    contextRe: string,
    exigences: string,
  ): Promise<string> {
    const prompt = `
Generate a single self-contained HTML file (HTML + CSS only) for a premium A4 print-ready CV.
This must look like a high-end European executive CV.

GLOBAL RULES:
- No external libraries, no JavaScript, no frameworks.
- Font: 'Garamond', 'Georgia', serif.
- Base size: 10pt, line-height: 1.6.
- A4 exact: 210mm x 297mm.

LAYOUT:
- CSS Grid: two columns (Sidebar 260px background #0f1923, Main area white).
- Sidebar: name, title, contact, skills, languages, education.
- Main: professional summary, work experience, certifications, projects.

CANDIDATE CONTEXT:
${contextRe}

REQUIREMENTS:
${exigences}

Output ONLY valid HTML. No markdown, no code fences, no explanations.
`;

    try {
      const model = this.gemini.getGenerativeModel({
        model: "gemini-2.0-flash",
      });
      const result = await model.generateContent(prompt);
      const raw = result.response.text();
      return raw.replace(/```html|```/gi, "").trim();
    } catch (err) {
      throw new InternalServerErrorException(
        `Gemini generation failed: ${(err as Error).message}`,
      );
    }
  }
}