import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { APP_GUARD } from '@nestjs/core';
import { ServeStaticModule } from '@nestjs/serve-static';
import { join } from 'path';
import { AppController } from 'src/app.controller';
import { AppService } from 'src/app.service';
import { CommonModule } from 'src/common/common.module';
import configuration from 'src/config/configuration';
import { AuthModule } from 'src/modules/auth/auth.module';
import { SessionGuard } from 'src/modules/auth/guards/session.guard';
import { CommentModule } from 'src/modules/comment/comment.module';
import { PostLikeModule } from 'src/modules/post-like/post-like.module';
import { PostModule } from 'src/modules/post/post.module';

@Module({
    imports: [
        ServeStaticModule.forRoot({
            rootPath: join(process.cwd(), 'uploads'),
            serveRoot: '/uploads',
        }),
        ConfigModule.forRoot({
            isGlobal: true,
            envFilePath: '.env',
            load: [configuration],
        }),
        CommonModule,
        AuthModule,
        PostModule,
        PostLikeModule,
        CommentModule,
    ],
    controllers: [AppController],
    providers: [
        AppService,
        {
            provide: APP_GUARD,
            useExisting: SessionGuard,
        },
    ],
})
export class AppModule {}
