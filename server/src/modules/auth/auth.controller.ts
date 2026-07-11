import { Body, Controller, Get, HttpCode, Post, Res } from '@nestjs/common';
import type { Response } from 'express';
import { AuthService } from 'src/modules/auth/auth.service';
import { Public } from 'src/modules/auth/decorators/public.decorator';
import type { UserSession } from 'src/modules/auth/decorators/session.decorator';
import { Session } from 'src/modules/auth/decorators/session.decorator';
import { SignInDto } from 'src/modules/auth/dto/sign-in.dto';
import { SignUpDto } from 'src/modules/auth/dto/sign-up.dto';

@Controller('auth')
export class AuthController {
    constructor(private readonly authService: AuthService) {}

    @Public()
    @Post('sign-up')
    signUp(@Body() dto: SignUpDto) {
        return this.authService.signUp(dto);
    }

    @Public()
    @Post('sign-in')
    signIn(@Body() dto: SignInDto, @Res({ passthrough: true }) res: Response) {
        return this.authService.signIn(dto, res);
    }

    @Post('sign-out')
    @HttpCode(204)
    async signOut(@Session() session: UserSession, @Res({ passthrough: true }) res: Response) {
        await this.authService.signOut(session, res);
    }

    @Get('session')
    getSession(@Session() session: UserSession) {
        return { data: session };
    }
}
