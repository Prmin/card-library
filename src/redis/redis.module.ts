// ตั้งค่า cache-manager ให้ไปเก็บของที่ Redis แล้วใช้เป็น cache กลางทั้งระบบ
import { Global, Module } from '@nestjs/common';
import { CACHE_MANAGER } from '@nestjs/cache-manager';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { caching } from 'cache-manager';
import { redisStore } from 'cache-manager-redis-yet';
import { RedisService } from './redis.service';

@Global() // ทำให้ RedisModule ใช้ได้ทุกที่แบบไม่ต้อง import ซ้ำบ่อย ๆ
@Module({
  imports: [ConfigModule],
  providers: [
    {
      // สมัครตัว cache หลักของระบบให้ชื่อว่า CACHE_MANAGER
      provide: CACHE_MANAGER,
      inject: [ConfigService],
      useFactory: async (config: ConfigService) => {
        // TTL ค่า default ถ้าไม่เซ็ตใน env → 60000 (ms)
        const ttl = Number(config.get('REDIS_TTL', 60000));

        // สร้าง cache instance ที่หลังบ้านใช้ redisStore
        // ตรงนี้คือจุดที่ผูก cache-manager เข้ากับ redis จริง ๆ
        return caching(redisStore, {
          socket: {
            host: config.get<string>('REDIS_HOST', 'localhost'),
            port: config.get<number>('REDIS_PORT', 6379),
          },
          // ถ้า Redis ตั้ง password ไว้ก็ส่งมาด้วย
          password: config.get<string>('REDIS_PASSWORD'),
          // อายุข้อมูลใน cache
          ttl,
        });
      },
    },
    // RedisService เป็น wrapper บาง ๆ ให้เรียก cache ได้ง่ายขึ้น
    RedisService,
  ],
  // ให้ module อื่นเอา RedisService ไป inject ใช้ได้
  exports: [RedisService],
})
export class RedisModule {}
