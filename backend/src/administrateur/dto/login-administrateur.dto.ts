import { IsEmail, IsNotEmpty, IsOptional } from 'class-validator';

export class LoginAdministrateurDto {
  @IsEmail()
  @IsNotEmpty()
  email!: string;

  @IsNotEmpty()
  motDePasse!: string;

  // Optional: support 'password' field as well
  @IsOptional()
  password?: string;
}
