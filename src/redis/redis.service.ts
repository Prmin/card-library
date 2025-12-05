// src/redis/redis.service.ts
import { Inject, Injectable, Logger } from '@nestjs/common';
import { CACHE_MANAGER } from '@nestjs/cache-manager';
import type { Cache } from 'cache-manager';

@Injectable()
export class RedisService {
  private readonly logger = new Logger(RedisService.name);

  constructor(@Inject(CACHE_MANAGER) private readonly cache: Cache) {}

  async get<T>(key: string): Promise<T | null> {
    const value = await this.cache.get<T>(key);
    return (value ?? null) as T | null;
  }

  async set<T>(key: string, value: T, ttlMs?: number): Promise<void> {
    await this.cache.set(key, value, ttlMs);
  }

  async del(key: string): Promise<void> {
    await this.cache.del(key);
  }

  async reset(): Promise<void> {
    const anyCache = this.cache as any;
    const store = anyCache.store;

    if (store && typeof store.reset === 'function') {
      await store.reset();
      return;
    }

    const client =
      store?.client ??
      store?.redis ??
      store?.client?.redis ??
      store?._redisClient;

    if (client && typeof client.flushDb === 'function') {
      await client.flushDb();
      return;
    }

    this.logger.warn(
      'reset() ถูกเรียกแต่ store ไม่มีทั้ง reset และ flushDb – ข้ามไปเฉย ๆ',
    );
  }
}
