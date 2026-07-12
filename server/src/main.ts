import { ConsoleLogger, ValidationPipe, VersioningType } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { NestFactory } from '@nestjs/core';
import cookieParser from 'cookie-parser';
import helmet from 'helmet';
import { AppModule } from 'src/app.module';

async function bootstrap() {
    const logger = new ConsoleLogger({
        logLevels: ['log', 'error', 'warn', 'debug', 'verbose'],
        prefix: 'BuddyScript',
        timestamp: true,
    });
    const app = await NestFactory.create(AppModule, { logger });
    const configService = app.get(ConfigService);

    // Security
    app.use(helmet());

    // Cookie parser
    app.use(cookieParser());

    // CORS — `ORIGINS=*` allows every origin; otherwise an explicit allowlist.
    const rawOrigins = configService.getOrThrow<string[]>('origins');
    const allowAll = rawOrigins.includes('*');
    app.enableCors({
        origin: allowAll ? true : rawOrigins,
        methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS'],
        credentials: true,
    });

    // Global validation pipe
    app.useGlobalPipes(
        new ValidationPipe({
            whitelist: true,
            forbidNonWhitelisted: true,
            transform: true,
            transformOptions: {
                enableImplicitConversion: true,
            },
        }),
    );

    // API versioning
    app.enableVersioning({
        type: VersioningType.URI,
        defaultVersion: '1',
    });

    // Global prefix
    const apiPrefix = configService.getOrThrow<string>('apiPrefix');
    app.setGlobalPrefix(apiPrefix);

    const port = configService.getOrThrow<number>('port');
    await app.listen(port);

    logger.log(`Application is running on: http://localhost:${port}/${apiPrefix}`, 'Main');
}

void bootstrap();
