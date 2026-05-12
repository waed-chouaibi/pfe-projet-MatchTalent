// src/candidat/candidat.controller.ts - COMPLETE CORRECTED VERSION
import { Controller, Get, Post, Body, Patch, Param, Delete, Res, HttpStatus, UseInterceptors, UploadedFile, UseGuards, Req } from '@nestjs/common';
import { CandidatService } from './candidat.service';
import { CreateCandidatDto } from './dto/create-candidat.dto';
import { UpdateCandidatDto } from './dto/update-candidat.dto';
import { FileInterceptor } from '@nestjs/platform-express';
import { extname } from 'path';
import { diskStorage } from 'multer';
import { AccessTokenGuard } from '../common/guards/accessToken.guard';
import { Response, Request } from 'express';
import { CvService } from '../cv/cv.service';
import { CreateCvDto } from '../cv/dto/create-cv.dto';
import { Cv } from '../cv/entities/cv.entity';

interface CustomRequest extends Request {
  user: {
    sub: number;
    username: string;
    role?: string;
    id?: number;
    userId?: number;
  };
}

@Controller('candidat')
export class CandidatController {
  constructor(
    private readonly candidatService: CandidatService,
    private readonly cvService: CvService,
  ) {}

  @Post()
  @UseInterceptors(FileInterceptor("imageURL", {
    storage: diskStorage({
      destination: './stockage',
      filename: (req, file, cb) => {
        cb(null, `${new Date().getTime()}${extname(file.originalname)}`);
      }
    })
  }))
  async create(@Body() createCandidatDto: CreateCandidatDto, @Res() response: Response, @UploadedFile() imageURL: Express.Multer.File) {
    try {
      console.log("📝 Creating candidate with email:", createCandidatDto.email);
      
      if (!createCandidatDto.dateInscription) {
        createCandidatDto.dateInscription = new Date();
      }
      
      if (typeof createCandidatDto.dateInscription === 'string') {
        createCandidatDto.dateInscription = new Date(createCandidatDto.dateInscription);
      }
      
      if (typeof createCandidatDto.dateNaissance === 'string') {
        createCandidatDto.dateNaissance = new Date(createCandidatDto.dateNaissance);
      }
      
      if (imageURL) {
        createCandidatDto.imageURL = imageURL.filename;
      }
      
      const newCandidat = await this.candidatService.create(createCandidatDto);
      
      const { password, ...candidatWithoutPassword } = newCandidat;
      
      return response.status(HttpStatus.CREATED).json({
        success: true,
        message: "User created successfully",
        data: candidatWithoutPassword
      });
    } catch (error: any) {
      console.error("❌ Error creating candidate:", error.message);
      
      if (error.response) {
        return response.status(HttpStatus.BAD_REQUEST).json({
          success: false,
          message: error.response.message || error.message,
          statusCode: 400
        });
      }
      
      return response.status(HttpStatus.BAD_REQUEST).json({
        success: false,
        statusCode: 400,
        message: error.message || "Error creating user"
      });
    }
  }

  @UseGuards(AccessTokenGuard)
  @Get('profile')
  async getProfile(@Req() req: CustomRequest, @Res() response: Response) {
    try {
      const userId = req.user.sub;
      const candidat = await this.candidatService.findOne(userId);
      const { password, ...candidatWithoutPassword } = candidat;
      
      // ✅ FIXED: Properly type cvData with union type
      let cvData: {
        id: number;
        cvPDF: string;
        dateCreation: Date;
        dateDerniereModification: Date;
      } | null = null;
      
      try {
        const cv = await this.cvService.findByCandidat(userId);
        if (cv) {
          cvData = {
            id: cv.id,
            cvPDF: cv.cvPDF,
            dateCreation: cv.dateCreation,
            dateDerniereModification: cv.dateDerniereModification,
          };
        }
      } catch (error) {
        console.log("No CV found for candidate");
      }
      
      return response.status(HttpStatus.OK).json({
        success: true,
        data: {
          ...candidatWithoutPassword,
          cv: cvData,
        }
      });
    } catch (error: any) {
      return response.status(HttpStatus.NOT_FOUND).json({
        success: false,
        message: "Candidate not found: " + error.message
      });
    }
  }

  // ✅ CV UPLOAD ENDPOINT
  @UseGuards(AccessTokenGuard)
  @Post('upload-cv')
  @UseInterceptors(FileInterceptor('cv', {
    storage: diskStorage({
      destination: './uploads/cvs',
      filename: (req, file, cb) => {
        const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1e9);
        const ext = extname(file.originalname);
        cb(null, `cv-${uniqueSuffix}${ext}`);
      },
    }),
    limits: {
      fileSize: 5 * 1024 * 1024, // 5MB
    },
  }))
  async uploadCV(
    @UploadedFile() file: Express.Multer.File,
    @Req() req: CustomRequest,
    @Res() response: Response,
  ) {
    try {
      const userId = req.user.sub;
      
      if (!file) {
        return response.status(HttpStatus.BAD_REQUEST).json({
          success: false,
          message: 'No file uploaded',
        });
      }

      // Check if candidate exists
      const candidat = await this.candidatService.findOne(userId);
      if (!candidat) {
        return response.status(HttpStatus.NOT_FOUND).json({
          success: false,
          message: 'Candidate not found',
        });
      }

      // ✅ FIXED: Explicitly type existingCv as Cv | null
      let existingCv: Cv | null = null;
      try {
        existingCv = await this.cvService.findByCandidat(userId);
      } catch (error) {
        console.log('No existing CV found, will create new one');
      }

      const cvData: CreateCvDto = {
        cvPDF: `/uploads/cvs/${file.filename}`,
        dateCreation: existingCv ? existingCv.dateCreation : new Date(),
        dateDerniereModification: new Date(),
      };

      let savedCv: Cv;
      if (existingCv) {
        savedCv = await this.cvService.update(existingCv.id, cvData);
      } else {
        savedCv = await this.cvService.create(cvData);
        savedCv.candidat = candidat;
        savedCv = await this.cvService.save(savedCv);
      }

      return response.status(HttpStatus.OK).json({
        success: true,
        message: 'CV uploaded successfully',
        data: {
          id: savedCv.id,
          url: savedCv.cvPDF,
          fileName: file.originalname,
          fileSize: file.size,
          uploadedAt: savedCv.dateDerniereModification,
        },
      });
    } catch (error: any) {
      console.error('CV upload error:', error);
      return response.status(HttpStatus.BAD_REQUEST).json({
        success: false,
        message: error.message || 'Failed to upload CV',
      });
    }
  }

  // ✅ GET CV ENDPOINT
  @UseGuards(AccessTokenGuard)
  @Get('cv')
  async getCV(@Req() req: CustomRequest, @Res() response: Response) {
    try {
      const userId = req.user.sub;
      
      const cv = await this.cvService.findByCandidat(userId);
      
      if (!cv) {
        return response.status(HttpStatus.NOT_FOUND).json({
          success: false,
          message: 'No CV found',
        });
      }

      return response.status(HttpStatus.OK).json({
        success: true,
        data: {
          id: cv.id,
          url: cv.cvPDF,
          fileName: cv.cvPDF.split('/').pop(),
          uploadedAt: cv.dateDerniereModification,
        },
      });
    } catch (error: any) {
      return response.status(HttpStatus.NOT_FOUND).json({
        success: false,
        message: error.message || 'CV not found',
      });
    }
  }

  // ✅ DELETE CV ENDPOINT
  @UseGuards(AccessTokenGuard)
  @Delete('cv')
  async deleteCV(@Req() req: CustomRequest, @Res() response: Response) {
    try {
      const userId = req.user.sub;
      
      const cv = await this.cvService.findByCandidat(userId);
      
      if (!cv) {
        return response.status(HttpStatus.NOT_FOUND).json({
          success: false,
          message: 'No CV found to delete',
        });
      }

      await this.cvService.remove(cv.id);

      return response.status(HttpStatus.OK).json({
        success: true,
        message: 'CV deleted successfully',
      });
    } catch (error: any) {
      return response.status(HttpStatus.BAD_REQUEST).json({
        success: false,
        message: error.message || 'Failed to delete CV',
      });
    }
  }

  @UseGuards(AccessTokenGuard)
  @Get()
  async findAll(@Res() response: Response) {
    try {
      const candidat = await this.candidatService.findAll();
      const safeCandidat = candidat.map(({ password, ...rest }) => rest);
      return response.status(HttpStatus.OK).json({
        success: true,
        message: "All candidates retrieved successfully",
        data: safeCandidat
      });
    } catch (error: any) {
      return response.status(HttpStatus.BAD_REQUEST).json({
        success: false,
        statusCode: 400,
        message: "Error: data not found - " + error.message
      });
    }
  }

  @UseGuards(AccessTokenGuard)
  @Get(':id')
  async findOne(@Param('id') id: string, @Res() response: Response) {
    try {
      const candidat = await this.candidatService.findOne(+id);
      const { password, ...candidatWithoutPassword } = candidat;
      return response.status(HttpStatus.OK).json({
        success: true,
        message: "Candidate retrieved successfully",
        data: candidatWithoutPassword
      });
    } catch (error: any) {
      return response.status(HttpStatus.BAD_REQUEST).json({
        success: false,
        statusCode: 400,
        message: "Error: candidate not found - " + error.message
      });
    }
  }

  @UseGuards(AccessTokenGuard)
  @Patch(':id')
  @UseInterceptors(FileInterceptor("imageURL", {
    storage: diskStorage({
      destination: './stockage',
      filename: (req, file, cb) => {
        cb(null, `${new Date().getTime()}${extname(file.originalname)}`);
      }
    })
  }))
  async update(@Param('id') id: string, @Body() updateCandidatDto: UpdateCandidatDto, @Res() response: Response, @UploadedFile() imageURL: Express.Multer.File) {
    try {
      if (imageURL) {
        updateCandidatDto.imageURL = imageURL.filename;
      }
      
      const updateCandidat = await this.candidatService.update(+id, updateCandidatDto);
      const { password, ...candidatWithoutPassword } = updateCandidat;
      
      return response.status(HttpStatus.OK).json({
        success: true,
        message: "Candidate updated successfully",
        data: candidatWithoutPassword
      });
    } catch (error: any) {
      return response.status(HttpStatus.BAD_REQUEST).json({
        success: false,
        statusCode: 400,
        message: "Error: update failed - " + error.message
      });
    }
  }

  @UseGuards(AccessTokenGuard)
  @Delete(':id')
  async remove(@Param('id') id: string, @Res() response: Response) {
    try {
      const candidat = await this.candidatService.remove(+id);
      return response.status(HttpStatus.OK).json({
        success: true,
        message: "Candidate removed successfully",
        data: { id: candidat }
      });
    } catch (error: any) {
      return response.status(HttpStatus.BAD_REQUEST).json({
        success: false,
        statusCode: 400,
        message: "Error: candidate not found - " + error.message
      });
    }
  }
}