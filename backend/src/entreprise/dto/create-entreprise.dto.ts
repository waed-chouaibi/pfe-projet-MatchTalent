import { IsNotEmpty, IsString, MinLength } from "class-validator";
import { CreateUtilisateurDto } from "../../utilisateur/dto/create-utilisateur.dto";

export class CreateEntrepriseDto extends CreateUtilisateurDto {
    @IsString()
    @IsNotEmpty()
    nomEntreprise!: string;

    @IsString()
    @IsNotEmpty()
    secteurActivite!: string;

    @IsString()
    @IsNotEmpty()
    taille!: string;

    // Ensure password is required and has minimum length
    @IsString()
    @IsNotEmpty()
    @MinLength(6)
    password!: string;
}