import 'multer';

import { Body, Controller, Delete, Get, Param, Patch, Post, Query, UploadedFile, UseInterceptors } from '@nestjs/common';
import { FileInterceptor } from '@nestjs/platform-express';
import type { UserSession } from 'src/modules/auth/decorators/session.decorator';
import { Session } from 'src/modules/auth/decorators/session.decorator';
import { CreatePostDto } from './dto/create-post.dto';
import { ListPostDto } from './dto/list-post.dto';
import { UpdatePostDto } from './dto/update-post.dto';
import { PostService } from './post.service';

@Controller('post')
export class PostController {
    constructor(private readonly postService: PostService) {}

    @Post()
    @UseInterceptors(FileInterceptor('image'))
    create(@Session() session: UserSession, @Body() dto: CreatePostDto, @UploadedFile() file?: Express.Multer.File) {
        return this.postService.create(session.user.id, dto, file);
    }

    @Patch(':id')
    @UseInterceptors(FileInterceptor('image'))
    update(
        @Session() session: UserSession,
        @Param('id') id: string,
        @Body() dto: UpdatePostDto,
        @UploadedFile() file?: Express.Multer.File,
    ) {
        return this.postService.update(session.user.id, id, dto, file);
    }

    @Get()
    list(@Session() session: UserSession, @Query() query: ListPostDto) {
        return this.postService.list(session.user.id, query);
    }

    @Delete(':id')
    remove(@Session() session: UserSession, @Param('id') id: string) {
        return this.postService.remove(session.user.id, id);
    }
}
