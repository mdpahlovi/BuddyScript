import { ForbiddenException, Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from 'src/common/services/prisma.service';
import { ReactionType } from 'src/generated/prisma/client';
import { CreateCommentDto } from './dto/create-comment.dto';
import { ReactCommentDto } from './dto/react-comment.dto';
import { UpdateCommentDto } from './dto/update-comment.dto';

const COMMENT_USER_INCLUDE = {
    select: {
        id: true,
        firstName: true,
        lastName: true,
        image: true,
    },
} as const;

export type CommentLikeResult = {
    likeCount: number;
    userLikeType: ReactionType | null;
};

export type CommentNode = {
    id: string;
    postId: string;
    userId: string;
    parentId: string | null;
    content: string | null;
    image: string | null;
    likeCount: number;
    createdAt: Date;
    updatedAt: Date;
    user: { id: string; firstName: string; lastName: string; image: string | null };
    replies: CommentNode[];
    ownLikeType: ReactionType | null;
};

@Injectable()
export class CommentService {
    constructor(private prisma: PrismaService) {}

    async list(userId: string, postId: string): Promise<{ data: CommentNode[] }> {
        await this.ensurePostAccessible(userId, postId);

        const comments = await this.prisma.comment.findMany({
            where: { postId },
            include: { user: COMMENT_USER_INCLUDE },
            orderBy: { createdAt: 'asc' },
        });

        const myLikes = await this.prisma.commentLike.findMany({
            where: { userId, commentId: { in: comments.map((c) => c.id) } },
            select: { commentId: true, type: true },
        });
        const myLikeMap = new Map(myLikes.map((l) => [l.commentId, l.type]));

        const nodes = new Map<string, CommentNode>();
        for (const c of comments) {
            nodes.set(c.id, {
                id: c.id,
                postId: c.postId,
                userId: c.userId,
                parentId: c.parentId,
                content: c.content,
                image: c.image,
                likeCount: c.likeCount,
                createdAt: c.createdAt,
                updatedAt: c.updatedAt,
                user: c.user,
                replies: [],
                ownLikeType: myLikeMap.get(c.id) ?? null,
            });
        }

        const roots: CommentNode[] = [];
        for (const node of nodes.values()) {
            if (node.parentId && nodes.has(node.parentId)) {
                nodes.get(node.parentId)!.replies.push(node);
            } else {
                roots.push(node);
            }
        }

        return { data: roots };
    }

    async create(userId: string, postId: string, dto: CreateCommentDto): Promise<{ data: CommentNode }> {
        await this.ensurePostAccessible(userId, postId);

        if (dto.parentId) {
            const parent = await this.prisma.comment.findUnique({
                where: { id: dto.parentId },
                select: { postId: true },
            });
            if (!parent || parent.postId !== postId) {
                throw new NotFoundException('Parent comment not found');
            }
        }

        const created = await this.prisma.$transaction(async (tx) => {
            const comment = await tx.comment.create({
                data: {
                    userId,
                    postId,
                    parentId: dto.parentId ?? null,
                    content: dto.content,
                },
                include: { user: COMMENT_USER_INCLUDE },
            });

            await tx.post.update({
                where: { id: postId },
                data: { commentCount: { increment: 1 } },
            });

            return comment;
        });

        return {
            data: {
                id: created.id,
                postId: created.postId,
                userId: created.userId,
                parentId: created.parentId,
                content: created.content,
                image: created.image,
                likeCount: created.likeCount,
                createdAt: created.createdAt,
                updatedAt: created.updatedAt,
                user: created.user,
                replies: [],
                ownLikeType: null,
            },
        };
    }

    async update(userId: string, commentId: string, dto: UpdateCommentDto): Promise<{ data: CommentNode }> {
        const existing = await this.prisma.comment.findUnique({
            where: { id: commentId },
            include: { user: COMMENT_USER_INCLUDE },
        });
        if (!existing) {
            throw new NotFoundException('Comment not found');
        }
        if (existing.userId !== userId) {
            throw new ForbiddenException('You can only edit your own comments');
        }

        const updated = await this.prisma.comment.update({
            where: { id: commentId },
            data: { content: dto.content },
            include: { user: COMMENT_USER_INCLUDE },
        });

        return {
            data: {
                id: updated.id,
                postId: updated.postId,
                userId: updated.userId,
                parentId: updated.parentId,
                content: updated.content,
                image: updated.image,
                likeCount: updated.likeCount,
                createdAt: updated.createdAt,
                updatedAt: updated.updatedAt,
                user: updated.user,
                replies: [],
                ownLikeType: null,
            },
        };
    }

    async remove(userId: string, commentId: string): Promise<{ data: { deletedCount: number } }> {
        const existing = await this.prisma.comment.findUnique({
            where: { id: commentId },
            select: { id: true, userId: true, postId: true },
        });
        if (!existing) {
            throw new NotFoundException('Comment not found');
        }
        if (existing.userId !== userId) {
            throw new ForbiddenException('You can only delete your own comments');
        }

        const result = await this.prisma.$transaction(async (tx) => {
            const before = await tx.comment.count({ where: { postId: existing.postId } });
            await tx.comment.delete({ where: { id: commentId } });
            const after = await tx.comment.count({ where: { postId: existing.postId } });
            const removed = Math.max(0, before - after);

            await tx.post.update({
                where: { id: existing.postId },
                data: { commentCount: { decrement: removed } },
            });

            return { deletedCount: removed };
        });

        return { data: result };
    }

    async react(userId: string, commentId: string, dto: ReactCommentDto): Promise<{ data: CommentLikeResult }> {
        await this.ensureCommentExists(commentId);

        const result = await this.prisma.$transaction(async (tx) => {
            const existing = await tx.commentLike.findUnique({
                where: { userId_commentId: { userId, commentId } },
                select: { type: true },
            });

            const like = await tx.commentLike.upsert({
                where: { userId_commentId: { userId, commentId } },
                create: { userId, commentId, type: dto.type },
                update: { type: dto.type },
                select: { type: true },
            });

            const comment = existing
                ? await tx.comment.findUniqueOrThrow({ where: { id: commentId }, select: { likeCount: true } })
                : await tx.comment.update({
                      where: { id: commentId },
                      data: { likeCount: { increment: 1 } },
                      select: { likeCount: true },
                  });

            return { likeCount: comment.likeCount, userLikeType: like.type };
        });

        return { data: result };
    }

    async unreact(userId: string, commentId: string): Promise<{ data: CommentLikeResult }> {
        await this.ensureCommentExists(commentId);

        const result = await this.prisma.$transaction(async (tx) => {
            const deleted = await tx.commentLike.deleteMany({ where: { userId, commentId } });

            const comment =
                deleted.count > 0
                    ? await tx.comment.update({
                          where: { id: commentId },
                          data: { likeCount: { decrement: 1 } },
                          select: { likeCount: true },
                      })
                    : await tx.comment.findUniqueOrThrow({ where: { id: commentId }, select: { likeCount: true } });

            return { likeCount: comment.likeCount, userLikeType: null };
        });

        return { data: result };
    }

    private async ensureCommentExists(commentId: string) {
        const comment = await this.prisma.comment.findUnique({
            where: { id: commentId },
            select: { id: true },
        });
        if (!comment) {
            throw new NotFoundException('Comment not found');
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
