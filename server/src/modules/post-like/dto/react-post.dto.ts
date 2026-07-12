import { IsEnum } from 'class-validator';
import { ReactionType } from 'src/generated/prisma/client';

export class ReactPostDto {
    @IsEnum(ReactionType)
    type!: ReactionType;
}
