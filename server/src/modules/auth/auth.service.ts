import { ConflictException, Injectable, UnauthorizedException } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { compare, hash } from 'bcrypt';
import { randomUUID } from 'crypto';
import type { Response } from 'express';
import { PrismaService } from 'src/common/services/prisma.service';
import { RedisService } from 'src/common/services/redis.service';
import type { UserSession } from 'src/modules/auth/decorators/session.decorator';
import type { SignInDto } from 'src/modules/auth/dto/sign-in.dto';
import type { SignUpDto } from 'src/modules/auth/dto/sign-up.dto';
import {
    clearSessionCookie,
    generateSessionToken,
    getSessionExpiry,
    hashToken,
    setSessionCookie,
} from 'src/modules/auth/lib/session.utils';

const BCRYPT_ROUNDS = 12;

@Injectable()
export class AuthService {
    constructor(
        private readonly prisma: PrismaService,
        private readonly configService: ConfigService,
        private readonly redis: RedisService,
    ) {}

    async signUp(dto: SignUpDto): Promise<{ data: UserSession['user'] }> {
        const existing = await this.prisma.user.findUnique({
            where: { email: dto.email },
            select: { id: true },
        });

        if (existing) {
            throw new ConflictException('A user with this email already exists');
        }

        const hashedPassword = await hash(dto.password, BCRYPT_ROUNDS);

        const user = await this.prisma.user.create({
            data: {
                id: randomUUID(),
                firstName: dto.firstName,
                lastName: dto.lastName,
                email: dto.email,
                password: hashedPassword,
            },
            select: {
                id: true,
                firstName: true,
                lastName: true,
                email: true,
                image: true,
            },
        });

        return { data: user };
    }

    async signIn(dto: SignInDto, res: Response): Promise<{ data: UserSession }> {
        const user = await this.prisma.user.findUnique({
            where: { email: dto.email },
            select: {
                id: true,
                firstName: true,
                lastName: true,
                email: true,
                image: true,
                password: true,
            },
        });

        if (!user) {
            throw new UnauthorizedException('Invalid email or password');
        }

        const passwordMatch = await compare(dto.password, user.password);
        if (!passwordMatch) {
            throw new UnauthorizedException('Invalid email or password');
        }

        const rawToken = generateSessionToken();
        const hashedToken = hashToken(rawToken);
        const expiresAt = getSessionExpiry(this.configService, dto.rememberMe);

        const session = await this.prisma.session.create({
            data: {
                id: randomUUID(),
                token: hashedToken,
                expiresAt,
                userId: user.id,
            },
            select: { id: true, expiresAt: true },
        });

        // eslint-disable-next-line @typescript-eslint/no-unused-vars
        const { password, ...safeUser } = user;
        const sessionPayload: UserSession = {
            user: safeUser,
            session: { id: session.id, expiresAt: session.expiresAt },
        };

        const ttlSeconds = Math.floor((expiresAt.getTime() - Date.now()) / 1000);
        await this.redis.set(`session:${hashedToken}`, sessionPayload, ttlSeconds);

        setSessionCookie(res, this.configService, rawToken, expiresAt);

        return { data: sessionPayload };
    }

    async signOut(session: UserSession, res: Response): Promise<void> {
        const dbSession = await this.prisma.session.findUnique({
            where: { id: session.session.id },
            select: { token: true },
        });

        await this.prisma.session
            .delete({
                where: { id: session.session.id },
            })
            .catch(() => {});

        if (dbSession) {
            await this.redis.del(`session:${dbSession.token}`);
        }

        clearSessionCookie(res, this.configService);
    }
}
