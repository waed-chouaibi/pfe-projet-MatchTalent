import { IsEmail, IsNotEmpty, IsOptional, IsString } from "class-validator";
import { CreateUtilisateurDto } from "../../utilisateur/dto/create-utilisateur.dto";

export class CreateAdministrateurDto extends CreateUtilisateurDto{
    
        @IsEmail()
        @IsNotEmpty()
        email!: string;
    
        @IsString()
        password!: string;
        
        @IsString()
        @IsOptional()
        refreshToken?: string | null;
}
