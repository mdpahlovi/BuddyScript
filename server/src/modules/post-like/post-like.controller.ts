import { Body, Controller, Delete, Get, Param, Post } from '@nestjs/common';
import type { UserSession } from 'src/modules/auth/decorators/session.decorator';
import { Session } from 'src/modules/auth/decorators/session.decorator';
import { ReactPostDto } from './dto/react-post.dto';
import { PostLikeService } from './post-like.service';

@Controller('post')
export class PostLikeController {
    constructor(private readonly postLikeService: PostLikeService) {}

    @Post(':postId/like')
    react(@Session() session: UserSession, @Param('postId') postId: string, @Body() dto: ReactPostDto) {
        return this.postLikeService.react(session.user.id, postId, dto);
    }

    @Delete(':postId/like')
    unreact(@Session() session: UserSession, @Param('postId') postId: string) {
        return this.postLikeService.unreact(session.user.id, postId);
    }

    @Get(':postId/likes')
    listLikers(@Session() session: UserSession, @Param('postId') postId: string) {
        return this.postLikeService.listLikers(session.user.id, postId);
    }
}
