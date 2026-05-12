import { IsString, IsNotEmpty, MinLength, Matches } from "class-validator";

export class UpdatePasswordDto {
    @IsString()
    @IsNotEmpty({ message: 'Old password is required' })
    oldPassword!: string;

    @IsString()
    @IsNotEmpty({ message: 'New password is required' })
    @MinLength(8, { message: 'Password must be at least 8 characters long' })
    @Matches(/^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[@$!%*?&])[A-Za-z\d@$!%*?&]/, {
        message: 'Password must contain at least 1 uppercase, 1 lowercase, 1 number, and 1 special character'
    })
    newPassword!: string;
}