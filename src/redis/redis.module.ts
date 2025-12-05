// ตั้งค่า cache-manager แบบกำหนดเองให้ใช้ redisStore และแชร์เป็น global cache
import { Global, Module } from '@nestjs/common';
import { CACHE_MANAGER } from '@nestjs/cache-manager';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { caching } from 'cache-manager';
import { redisStore } from 'cache-manager-redis-yet';
import { RedisService } from './redis.service';

@Global()
@Module({
  imports: [ConfigModule],
  providers: [
    {
      provide: CACHE_MANAGER,
      inject: [ConfigService],
      useFactory: async (config: ConfigService) => {
        const ttl = Number(config.get('REDIS_TTL', 60000));
        return caching(redisStore, {
          socket: {
            host: config.get<string>('REDIS_HOST', 'localhost'),
            port: config.get<number>('REDIS_PORT', 6379),
          },
          password: config.get<string>('REDIS_PASSWORD'),
          ttl,
        });
      },
    },
    RedisService,
  ],
  exports: [RedisService],
})
export class RedisModule {}
