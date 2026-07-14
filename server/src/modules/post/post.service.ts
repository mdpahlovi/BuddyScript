import 'multer';

import { ForbiddenException, Injectable, NotFoundException } from '@nestjs/common';
import { CloudinaryService } from 'src/common/services/cloudinary.service';
import { PrismaService } from 'src/common/services/prisma.service';
import { Prisma } from 'src/generated/prisma/client';
import { CreatePostDto } from './dto/create-post.dto';
import { ListPostDto } from './dto/list-post.dto';
import { UpdatePostDto } from './dto/update-post.dto';

const POST_INCLUDES: Prisma.PostInclude = {
    user: {
        select: {
            id: true,
            firstName: true,
            lastName: true,
            image: true,
        },
    },
};

@Injectable()
export class PostService {
    constructor(
        private prisma: PrismaService,
        private cloudinary: CloudinaryService,
    ) {}

    async create(userId: string, dto: CreatePostDto, file?: Express.Multer.File) {
        let imageUrl: string | null = null;

        if (file) {
            const uploadResult = await this.cloudinary.uploadImage(file);
            imageUrl = uploadResult.secure_url;
        }

        const created = await this.prisma.post.create({
            data: {
                userId,
                content: dto.content,
                visibility: dto.visibility,
                image: imageUrl,
            },
            include: POST_INCLUDES,
        });

        return { data: created };
    }

    async update(userId: string, postId: string, dto: UpdatePostDto, file?: Express.Multer.File) {
        const post = await this.prisma.post.findUnique({
            where: { id: postId },
        });

        if (!post) {
            throw new NotFoundException('Post not found');
        }

        if (post.userId !== userId) {
            throw new ForbiddenException('You can only update your own posts');
        }

        let imageUrl = post.image;
        if (file) {
            const uploadResult = await this.cloudinary.uploadImage(file);
            imageUrl = uploadResult.secure_url;
        }

        const updated = await this.prisma.post.update({
            where: { id: postId },
            data: {
                content: dto.content,
                visibility: dto.visibility,
                image: imageUrl,
            },
            include: POST_INCLUDES,
        });

        return { data: updated };
    }

    async list(userId: string, query: ListPostDto) {
        const { page, limit } = query;
        const skip = (page - 1) * limit;

        const where: Prisma.PostWhereInput = {
            OR: [{ userId }, { visibility: 'PUBLIC' }],
        };

        const [posts, total] = await Promise.all([
            this.prisma.post.findMany({
                where,
                include: {
                    user: POST_INCLUDES.user,
                    likes: {
                        take: 3,
                        orderBy: { createdAt: 'desc' },
                        include: {
                            user: {
                                select: {
                                    id: true,
                                    firstName: true,
                                    lastName: true,
                                    image: true,
                                },
                            },
                        },
                    },
                },
                orderBy: { createdAt: 'desc' },
                skip,
                take: limit,
            }),
            this.prisma.post.count({ where }),
        ]);

        const myLikes = await this.prisma.postLike.findMany({
            where: { userId, postId: { in: posts.map((p) => p.id) } },
            select: { postId: true, type: true },
        });
        const myLikeMap = new Map(myLikes.map((l) => [l.postId, l.type]));

        const data = posts.map(({ likes, ...rest }) => ({
            ...rest,
            likes,
            userLikeType: myLikeMap.get(rest.id) ?? null,
        }));

        return {
            data,
            meta: {
                total,
                page,
                limit,
                totalPages: Math.ceil(total / limit),
            },
        };
    }

    async remove(userId: string, postId: string) {
        const post = await this.prisma.post.findUnique({
            where: { id: postId },
            select: { userId: true, image: true },
        });

        if (!post) throw new NotFoundException('Post not found');

        if (post.userId !== userId) throw new ForbiddenException('You can only delete your own post');

        await this.prisma.post.delete({ where: { id: postId } });

        return { data: { id: postId } };
    }
}
