import { IsEnum } from 'class-validator';
import { ReactionType } from 'src/generated/prisma/client';

export class ReactCommentDto {
    @IsEnum(ReactionType)
    type!: ReactionType;
}
