import { CanActivate, ExecutionContext, Injectable, UnauthorizedException } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { Reflector } from '@nestjs/core';
import type { Request, Response } from 'express';
import { PrismaService } from 'src/common/services/prisma.service';
import { RedisService } from 'src/common/services/redis.service';
import { IS_PUBLIC_KEY } from 'src/modules/auth/decorators/public.decorator';
import type { UserSession } from 'src/modules/auth/decorators/session.decorator';
import { hashToken, setSessionCookie } from 'src/modules/auth/lib/session.utils';

interface RequestWithSession extends Request {
    session?: UserSession;
}

/**
 * Global guard that enforces authentication. Reads the session cookie,
 * looks up the matching `Session` row (storing sha256-hashed tokens), and
 * attaches `request.session` for downstream handlers.
 *
 * Honors `@Public()` from `public.decorator.ts` — the guard short-circuits
 * for public routes.
 */
@Injectable()
export class SessionGuard implements CanActivate {
    constructor(
        private readonly reflector: Reflector,
        private readonly prisma: PrismaService,
        private readonly configService: ConfigService,
        private readonly redis: RedisService,
    ) {}

    async canActivate(context: ExecutionContext): Promise<boolean> {
        const isPublic = this.reflector.getAllAndOverride<boolean>(IS_PUBLIC_KEY, [context.getHandler(), context.getClass()]);
        if (isPublic) {
            return true;
        }

        const request = context.switchToHttp().getRequest<RequestWithSession>();
        const response = context.switchToHttp().getResponse<Response>();

        const cookieName = this.configService.getOrThrow<string>('auth.cookieName');
        const rawToken: string | undefined = request.cookies?.[cookieName];

        if (!rawToken) {
            throw new UnauthorizedException('Session cookie missing');
        }

        const hashedToken = hashToken(rawToken);
        const cacheKey = `session:${hashedToken}`;

        let sessionPayload = await this.redis.get<UserSession>(cacheKey);
        let cacheWasMiss = false;

        if (!sessionPayload) {
            cacheWasMiss = true;
            sessionPayload = await this.loadSessionFromDb(hashedToken);
        }

        if (!sessionPayload) {
            throw new UnauthorizedException('Invalid or expired session');
        }

        const expiresAt = new Date(sessionPayload.session.expiresAt);
        if (expiresAt <= new Date()) {
            await Promise.all([
                this.redis.del(cacheKey),
                this.prisma.session.delete({ where: { id: sessionPayload.session.id } }).catch(() => {}),
            ]);
            throw new UnauthorizedException('Session expired');
        }

        const refreshThreshold = this.configService.getOrThrow<number>('auth.refreshThreshold');
        const remainingSeconds = Math.floor((expiresAt.getTime() - Date.now()) / 1000);

        if (remainingSeconds < refreshThreshold) {
            const slidingWindow = this.configService.getOrThrow<number>('auth.slidingWindow');
            const newExpiresAt = new Date(Date.now() + slidingWindow * 1000);

            await this.prisma.session.update({
                where: { id: sessionPayload.session.id },
                data: { expiresAt: newExpiresAt },
            });

            sessionPayload.session.expiresAt = newExpiresAt;
            const newTtl = Math.floor((newExpiresAt.getTime() - Date.now()) / 1000);
            await this.redis.set(cacheKey, sessionPayload, newTtl);

            setSessionCookie(response, this.configService, rawToken, newExpiresAt);

            cacheWasMiss = false;
        }

        if (cacheWasMiss) {
            const ttl = Math.floor((expiresAt.getTime() - Date.now()) / 1000);
            await this.redis.set(cacheKey, sessionPayload, ttl);
        }

        request.session = sessionPayload;

        return true;
    }

    /**
     * Loads a session + user from the database by hashed token.
     * Returns `null` if no matching active session is found.
     */
    private async loadSessionFromDb(hashedToken: string): Promise<UserSession | null> {
        const session = await this.prisma.session.findUnique({
            where: { token: hashedToken },
            select: {
                id: true,
                expiresAt: true,
                user: {
                    select: {
                        id: true,
                        firstName: true,
                        lastName: true,
                        email: true,
                        image: true,
                    },
                },
            },
        });

        if (!session) {
            return null;
        }

        return {
            user: session.user,
            session: { id: session.id, expiresAt: session.expiresAt },
        };
    }
}
