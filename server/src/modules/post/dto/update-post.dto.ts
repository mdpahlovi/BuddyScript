import { IsEnum, IsOptional, IsString, MaxLength } from 'class-validator';
import { Visibility } from 'src/generated/prisma/client';

export class UpdatePostDto {
    @IsOptional()
    @IsString()
    @MaxLength(5000)
    content?: string;

    @IsOptional()
    @IsEnum(Visibility)
    visibility?: Visibility;
}
