import { SetMetadata } from '@nestjs/common';

export const IS_PUBLIC_KEY = 'isPublic';

/**
 * Marks a route or controller as public, bypassing `SessionGuard`.
 *
 * @example
 * ```ts
 * @Public()
 * @Post('sign-in')
 * signIn(...) { ... }
 * ```
 */
export const Public = (): MethodDecorator & ClassDecorator => SetMetadata(IS_PUBLIC_KEY, true);
