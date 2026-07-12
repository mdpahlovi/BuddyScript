import { Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import type { Response } from 'express';
import { PrismaService } from 'src/common/services/prisma.service';
import type { UserSession } from 'src/modules/auth/decorators/session.decorator';
import type { SignInDto } from './dto/sign-in.dto';
import type { SignUpDto } from './dto/sign-up.dto';

@Injectable()
export class AuthService {
    constructor(
        private readonly prisma: PrismaService,
        private readonly configService: ConfigService,
    ) {}

    async signUp(dto: SignUpDto): Promise<{ data: UserSession }> {}

    async signIn(dto: SignInDto, res: Response): Promise<{ data: UserSession }> {}

    async signOut(session: UserSession, res: Response): Promise<void> {}
}
