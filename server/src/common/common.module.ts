import { Global, Module } from '@nestjs/common';
import { PrismaService } from 'src/common/services/prisma.service';
import { RedisService } from 'src/common/services/redis.service';

@Global()
@Module({
    providers: [PrismaService, RedisService],
    exports: [PrismaService, RedisService],
})
export class CommonModule {}
