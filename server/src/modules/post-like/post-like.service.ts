import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from 'src/common/services/prisma.service';
import { ReactPostDto } from './dto/react-post.dto';

const LIKE_USER_INCLUDE = {
    select: {
        id: true,
        firstName: true,
        lastName: true,
        image: true,
    },
} as const;

@Injectable()
export class PostLikeService {
    constructor(private prisma: PrismaService) {}

    async react(userId: string, postId: string, dto: ReactPostDto) {
        await this.ensurePostExists(postId);

        const result = await this.prisma.$transaction(async (tx) => {
            const existing = await tx.postLike.findUnique({
                where: { userId_postId: { userId, postId } },
                select: { type: true },
            });

            const like = await tx.postLike.upsert({
                where: { userId_postId: { userId, postId } },
                create: { userId, postId, type: dto.type },
                update: { type: dto.type },
                select: { type: true },
            });

            const post = existing
                ? await tx.post.findUniqueOrThrow({ where: { id: postId }, select: { likeCount: true } })
                : await tx.post.update({
                      where: { id: postId },
                      data: { likeCount: { increment: 1 } },
                      select: { likeCount: true },
                  });

            return { likeCount: post.likeCount, userLikeType: like.type };
        });

        return { data: result };
    }

    async unreact(userId: string, postId: string) {
        await this.ensurePostExists(postId);

        const result = await this.prisma.$transaction(async (tx) => {
            const deleted = await tx.postLike.deleteMany({
                where: { userId, postId },
            });

            const post =
                deleted.count > 0
                    ? await tx.post.update({
                          where: { id: postId },
                          data: { likeCount: { decrement: 1 } },
                          select: { likeCount: true },
                      })
                    : await tx.post.findUniqueOrThrow({ where: { id: postId }, select: { likeCount: true } });

            return { likeCount: post.likeCount, userLikeType: null };
        });

        return { data: result };
    }

    async listLikers(userId: string, postId: string) {
        await this.ensurePostAccessible(userId, postId);

        const likes = await this.prisma.postLike.findMany({
            where: { postId },
            include: { user: LIKE_USER_INCLUDE },
            orderBy: { createdAt: 'desc' },
        });

        return { data: likes };
    }

    private async ensurePostExists(postId: string) {
        const post = await this.prisma.post.findUnique({
            where: { id: postId },
            select: { id: true },
        });
        if (!post) {
            throw new NotFoundException('Post not found');
        }
    }

    private async ensurePostAccessible(userId: string, postId: string) {
        const post = await this.prisma.post.findFirst({
            where: {
                OR: [
                    { id: postId, userId },
                    { id: postId, visibility: 'PUBLIC' },
                ],
            },
            select: { id: true },
        });
        if (!post) {
            throw new NotFoundException('Post not found');
        }
    }
}
