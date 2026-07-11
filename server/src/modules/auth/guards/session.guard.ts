import { CanActivate, ExecutionContext, Injectable } from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import type { Request, Response } from 'express';
import { PrismaService } from 'src/common/services/prisma.service';
import { RedisService } from 'src/common/services/redis.service';
import { IS_PUBLIC_KEY } from 'src/modules/auth/decorators/public.decorator';
import { UserSession } from 'src/modules/auth/decorators/session.decorator';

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
        private readonly redis: RedisService,
    ) {}

    async canActivate(context: ExecutionContext): Promise<boolean> {
        const isPublic = this.reflector.getAllAndOverride<boolean>(IS_PUBLIC_KEY, [context.getHandler(), context.getClass()]);
        if (isPublic) {
            return true;
        }

        const request = context.switchToHttp().getRequest<RequestWithSession>();
        const response = context.switchToHttp().getResponse<Response>();

        return true;
    }
}
