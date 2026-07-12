import { Global, Module } from '@nestjs/common';
import { CloudinaryService } from 'src/common/services/cloudinary.service';
import { PrismaService } from 'src/common/services/prisma.service';
import { RedisService } from 'src/common/services/redis.service';

@Global()
@Module({
    providers: [PrismaService, RedisService, CloudinaryService],
    exports: [PrismaService, RedisService, CloudinaryService],
})
export class CommonModule {}
