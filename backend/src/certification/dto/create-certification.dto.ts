import { IsDate, IsString } from "class-validator";
import { Type } from "class-transformer";

export class CreateCertificationDto {
    @IsString()
    nom!: string;

    @IsString()
    organisme!: string;

    @Type(() => Date)
    @IsDate()
    dateObtention!: Date;

    @IsString()
    urlCertificat!: string;
}