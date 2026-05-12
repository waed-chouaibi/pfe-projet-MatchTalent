import { Type } from "class-transformer";
import { IsDate, IsString } from "class-validator";

export class CreateFormationDto {
    @IsString()
    diplome!: string;

    @IsString()
    etablissement!: string;

    @Type(() => Date)
    @IsDate()
    dateDebut!: Date;

    @Type(() => Date)
    @IsDate()
    dateFin!: Date;

    @IsString()
    mention!: string;
}