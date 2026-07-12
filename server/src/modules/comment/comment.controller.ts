import { Body, Controller, Delete, Get, Param, Patch, Post } from '@nestjs/common';
import type { UserSession } from 'src/modules/auth/decorators/session.decorator';
import { Session } from 'src/modules/auth/decorators/session.decorator';
import { CommentService } from './comment.service';
import { CreateCommentDto } from './dto/create-comment.dto';
import { ReactCommentDto } from './dto/react-comment.dto';
import { UpdateCommentDto } from './dto/update-comment.dto';

@Controller('post')
export class CommentController {
    constructor(private readonly commentService: CommentService) {}

    @Get(':postId/comment')
    list(@Session() session: UserSession, @Param('postId') postId: string) {
        return this.commentService.list(session.user.id, postId);
    }

    @Post(':postId/comment')
    create(@Session() session: UserSession, @Param('postId') postId: string, @Body() dto: CreateCommentDto) {
        return this.commentService.create(session.user.id, postId, dto);
    }

    @Patch('comment/:commentId')
    update(@Session() session: UserSession, @Param('commentId') commentId: string, @Body() dto: UpdateCommentDto) {
        return this.commentService.update(session.user.id, commentId, dto);
    }

    @Delete('comment/:commentId')
    remove(@Session() session: UserSession, @Param('commentId') commentId: string) {
        return this.commentService.remove(session.user.id, commentId);
    }

    @Post('comment/:commentId/like')
    react(@Session() session: UserSession, @Param('commentId') commentId: string, @Body() dto: ReactCommentDto) {
        return this.commentService.react(session.user.id, commentId, dto);
    }

    @Delete('comment/:commentId/like')
    unreact(@Session() session: UserSession, @Param('commentId') commentId: string) {
        return this.commentService.unreact(session.user.id, commentId);
    }
}
