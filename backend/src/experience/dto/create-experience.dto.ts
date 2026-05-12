import { Type } from "class-transformer";
import { IsDate, IsString } from "class-validator";

export class CreateExperienceDto {
    @IsString()
    poste!: string;

    @IsString()
    entreprise!: string;

    @Type(() => Date)
    @IsDate()
    dateDebut!: Date;

    @Type(() => Date)
    @IsDate()
    dateFin!: Date;

    @IsString()
    description!: string;
}