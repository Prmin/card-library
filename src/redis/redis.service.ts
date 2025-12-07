// src/redis/redis.service.ts
// ตัวช่วยฝั่งแอป ให้เรียกใช้ cache-manager ผ่าน interface ง่าย ๆ
import { Inject, Injectable, Logger } from '@nestjs/common';
import { CACHE_MANAGER } from '@nestjs/cache-manager';
import type { Cache } from 'cache-manager';

@Injectable()
export class RedisService {
  private readonly logger = new Logger(RedisService.name);

  // ดึง instance ของ cache หลักมาจาก Nest ผ่าน token CACHE_MANAGER
  constructor(@Inject(CACHE_MANAGER) private readonly cache: Cache) {}

  // อ่านค่าจาก cache ตาม key
  // ถ้าไม่เจอให้คืน null กลับไปแทน undefined
  async get<T>(key: string): Promise<T | null> {
    const value = await this.cache.get<T>(key);
    return (value ?? null) as T | null;
  }

  // เขียนค่าเข้า cache พร้อม TTL (ms) ถ้ามีส่งมา
  async set<T>(key: string, value: T, ttlMs?: number): Promise<void> {
    await this.cache.set(key, value, ttlMs);
  }

  // ลบ key ตัวเดียวออกจาก cache
  async del(key: string): Promise<void> {
    await this.cache.del(key);
  }

  // ใช้สำหรับเคลียร์ cache ทั้งก้อน
  // พยายาม support ได้ทั้งแบบมี store.reset() และแบบที่ให้ flushDb ผ่าน redis client
  async reset(): Promise<void> {
    const anyCache = this.cache as any;
    const store = anyCache.store;

    // เคสปกติของ cache-manager บางตัวจะมี store.reset ให้ใช้ตรง ๆ
    if (store && typeof store.reset === 'function') {
      await store.reset();
      return;
    }

    // ถ้าไม่มี reset ให้ลองไล่หา redis client ด้านใน
    const client =
      store?.client ??
      store?.redis ??
      store?.client?.redis ??
      store?._redisClient;

    // ถ้ามี client และรองรับ flushDb → ล้างทั้ง database
    if (client && typeof client.flushDb === 'function') {
      await client.flushDb();
      return;
    }

    // มาถึงตรงนี้คือไม่มีอะไรให้ทำแล้ว แค่ log เตือนเฉย ๆ
    this.logger.warn(
      'reset() ถูกเรียกแต่ store ไม่มีทั้ง reset และ flushDb – ข้ามไปเฉย ๆ',
    );
  }
}
