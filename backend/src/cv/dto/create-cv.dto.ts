import { IsDate, IsString, IsOptional } from "class-validator";
import { Type } from "class-transformer";

export class CreateCvDto {
  @IsOptional()
  @IsString()
  cvPDF?: string;

  @IsOptional()
  @Type(() => Date)
  @IsDate()
  dateCreation?: Date;

  @IsOptional()
  @Type(() => Date)
  @IsDate()
  dateDerniereModification?: Date;
}