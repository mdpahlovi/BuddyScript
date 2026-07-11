import { createParamDecorator, ExecutionContext } from '@nestjs/common';
import type { Request } from 'express';

export interface UserSession {
    user: {
        id: string;
        firstName: string;
        lastName: string;
        email: string;
        image: string | null;
    };
    session: {
        id: string;
        expiresAt: Date;
    };
}

interface RequestWithSession extends Request {
    session?: UserSession;
}

/**
 * Extracts the `UserSession` from the request, populated by `SessionGuard`.
 */
export const Session = createParamDecorator((_data: unknown, ctx: ExecutionContext): UserSession => {
    const request = ctx.switchToHttp().getRequest<RequestWithSession>();
    if (!request.session) {
        throw new Error('Session decorator used on a route not protected by SessionGuard');
    }
    return request.session;
});
