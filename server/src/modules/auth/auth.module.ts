import { Module } from '@nestjs/common';
import { AuthController } from 'src/modules/auth/auth.controller';
import { AuthService } from 'src/modules/auth/auth.service';
import { SessionGuard } from 'src/modules/auth/guards/session.guard';

@Module({
    controllers: [AuthController],
    providers: [AuthService, SessionGuard],
    exports: [AuthService, SessionGuard],
})
export class AuthModule {}
