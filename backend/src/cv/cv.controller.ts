import {
  Controller,
  Get,
  Post,
  Body,
  Patch,
  Param,
  Delete,
  Res,
  HttpStatus,
  UseGuards,
  ParseIntPipe,
} from "@nestjs/common";
import { Response } from "express";
import { CvService } from "./cv.service";
import { CreateCvDto } from "./dto/create-cv.dto";
import { UpdateCvDto } from "./dto/update-cv.dto";
import { GenerateCvDto } from "./dto/generate-cv.dto";
import { AccessTokenGuard } from "../common/guards/accessToken.guard";

@Controller("cv")
export class CvController {
  constructor(private readonly cvService: CvService) {}

  @Post("generate")
  async generate(
    @Body() generateCvDto: GenerateCvDto,
    @Res() res: Response,
  ) {
    try {
      const cv = await this.cvService.generateWithGemini(generateCvDto);
      return res.status(HttpStatus.CREATED).json({
        message: "CV generated and saved successfully",
        cv,
      });
    } catch (error: any) {
      const status =
        error.status === 404
          ? HttpStatus.NOT_FOUND
          : HttpStatus.INTERNAL_SERVER_ERROR;
      return res.status(status).json({
        statusCode: status,
        message: "error generating CV: " + error.message,
      });
    }
  }

  @Post()
  async create(@Body() createCvDto: CreateCvDto, @Res() res: Response) {
    try {
      const newCv = await this.cvService.create(createCvDto);
      return res.status(HttpStatus.CREATED).json({
        message: "CV created successfully",
        newCv,
      });
    } catch (error: any) {
      return res.status(HttpStatus.BAD_REQUEST).json({
        statusCode: 400,
        message: "error creating CV: " + error.message,
      });
    }
  }

  @UseGuards(AccessTokenGuard)
  @Get()
  async findAll(@Res() res: Response) {
    try {
      const cv = await this.cvService.findAll();
      return res.status(HttpStatus.OK).json({
        message: "all CVs retrieved successfully",
        cv,
      });
    } catch (error: any) {
      return res.status(HttpStatus.BAD_REQUEST).json({
        statusCode: 400,
        message: "error: " + error.message,
      });
    }
  }

  @UseGuards(AccessTokenGuard)
  @Get(":id")
  async findOne(
    @Param("id", ParseIntPipe) id: number,
    @Res() res: Response,
  ) {
    try {
      const cv = await this.cvService.findOne(id);
      return res.status(HttpStatus.OK).json({
        message: "CV retrieved successfully",
        cv,
      });
    } catch (error: any) {
      return res.status(HttpStatus.BAD_REQUEST).json({
        statusCode: 400,
        message: "error: CV not found - " + error.message,
      });
    }
  }

  @UseGuards(AccessTokenGuard)
  @Patch(":id")
  async update(
    @Param("id", ParseIntPipe) id: number,
    @Body() updateCvDto: UpdateCvDto,
    @Res() res: Response,
  ) {
    try {
      const cv = await this.cvService.update(id, updateCvDto);
      return res.status(HttpStatus.OK).json({
        message: "CV updated successfully",
        cv,
      });
    } catch (error: any) {
      return res.status(HttpStatus.BAD_REQUEST).json({
        statusCode: 400,
        message: "error: update failed - " + error.message,
      });
    }
  }

  @UseGuards(AccessTokenGuard)
  @Delete(":id")
  async remove(
    @Param("id", ParseIntPipe) id: number,
    @Res() res: Response,
  ) {
    try {
      const cv = await this.cvService.remove(id);
      return res.status(HttpStatus.OK).json({
        message: "CV removed successfully",
        cv,
      });
    } catch (error: any) {
      return res.status(HttpStatus.BAD_REQUEST).json({
        statusCode: 400,
        message: "error: CV not found - " + error.message,
      });
    }
  }
}