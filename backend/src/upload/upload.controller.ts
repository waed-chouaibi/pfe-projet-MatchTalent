// src/upload/upload.controller.ts
import { Controller, Post, UseInterceptors, UploadedFile, Res, UseGuards, HttpStatus } from '@nestjs/common';
import { FileInterceptor } from '@nestjs/platform-express';
import { diskStorage } from 'multer';
import { v4 as uuidv4 } from 'uuid';
import { extname } from 'path';
import { Response } from 'express';
import { AccessTokenGuard } from '../common/guards/accessToken.guard';
import { ConfigService } from '@nestjs/config';

@Controller('upload')
export class UploadController {
  constructor(private configService: ConfigService) {}

  @UseGuards(AccessTokenGuard)
  @Post('image')
  @UseInterceptors(FileInterceptor('file', {
    storage: diskStorage({
      destination: './uploads/profile-images',
      filename: (req, file, cb) => {
        const uniqueSuffix = `${Date.now()}-${uuidv4()}`;
        cb(null, `${uniqueSuffix}${extname(file.originalname)}`);
      }
    }),
    fileFilter: (req, file, cb) => {
      const allowedMimes = ['image/jpeg', 'image/jpg', 'image/png', 'image/gif', 'image/webp'];
      if (allowedMimes.includes(file.mimetype)) {
        cb(null, true);
      } else {
        cb(new Error('Only image files (JPEG, PNG, GIF, WEBP) are allowed'), false);
      }
    },
    limits: {
      fileSize: 5 * 1024 * 1024, // 5MB
    },
  }))
  async uploadImage(@UploadedFile() file: Express.Multer.File, @Res() res: Response) {
    try {
      if (!file) {
        return res.status(HttpStatus.BAD_REQUEST).json({
          success: false,
          message: 'No file uploaded',
        });
      }

      // ✅ Return FULL URL instead of relative path
      const baseUrl = this.configService.get('API_URL') || `http://localhost:3001`;
      const imageUrl = `${baseUrl}/uploads/profile-images/${file.filename}`;
      
      console.log('✅ Image uploaded successfully:', imageUrl);
      
      return res.status(HttpStatus.OK).json({
        success: true,
        url: imageUrl,
        filename: file.filename,
        message: 'Image uploaded successfully',
      });
    } catch (error: any) {
      console.error('Upload error:', error);
      return res.status(HttpStatus.INTERNAL_SERVER_ERROR).json({
        success: false,
        message: error.message || 'Failed to upload image',
      });
    }
  }
}