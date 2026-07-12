import { ConfigService } from '@nestjs/config';
import { createHash, randomBytes } from 'crypto';
import type { Response } from 'express';
import type { AppConfig } from 'src/config/configuration';

export function generateSessionToken(): string {
    return randomBytes(32).toString('hex');
}

export function hashToken(token: string): string {
    return createHash('sha256').update(token).digest('hex');
}

export function getSessionExpiry(configService: ConfigService, rememberMe: boolean): Date {
    const ttl = rememberMe
        ? configService.getOrThrow<number>('auth.sessionLongTtl')
        : configService.getOrThrow<number>('auth.sessionShortTtl');

    return new Date(Date.now() + ttl * 1000);
}

export function setSessionCookie(res: Response, configService: ConfigService, token: string, expiresAt: Date): void {
    const cookieName = configService.getOrThrow<string>('auth.cookieName');
    const secure = configService.getOrThrow<boolean>('auth.cookieSecure');
    const sameSite = configService.getOrThrow<AppConfig['auth']['cookieSameSite']>('auth.cookieSameSite');

    res.cookie(cookieName, token, {
        httpOnly: true,
        secure,
        sameSite,
        expires: expiresAt,
        path: '/',
    });
}

export function clearSessionCookie(res: Response, configService: ConfigService): void {
    const cookieName = configService.getOrThrow<string>('auth.cookieName');
    const secure = configService.getOrThrow<boolean>('auth.cookieSecure');
    const sameSite = configService.getOrThrow<AppConfig['auth']['cookieSameSite']>('auth.cookieSameSite');

    res.clearCookie(cookieName, {
        httpOnly: true,
        secure,
        sameSite,
        path: '/',
    });
}
