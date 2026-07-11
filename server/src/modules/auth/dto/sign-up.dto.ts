import { IsEmail, IsOptional, IsString, MaxLength, MinLength } from 'class-validator';

export class SignUpDto {
    @IsOptional()
    @IsString()
    firstName: string = '';

    @IsOptional()
    @IsString()
    lastName: string = '';

    @IsEmail()
    email!: string;

    @IsString()
    @MinLength(6)
    @MaxLength(32)
    password!: string;
}
