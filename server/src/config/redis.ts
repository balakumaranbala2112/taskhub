import Redis from 'ioredis';
import RedisMock from 'ioredis-mock';

export type RedisMode = 'redis' | 'ioredis-mock' | 'disconnected';

export interface RedisLike {
  get(key: string): Promise<string | null>;
  set(key: string, value: string, mode?: string, duration?: number): Promise<unknown>;
  setex(key: string, seconds: number, value: string): Promise<unknown>;
  del(...keys: string[]): Promise<number>;
  incr(key: string): Promise<number>;
  expire(key: string, seconds: number): Promise<number>;
  ttl(key: string): Promise<number>;
  lpush(key: string, ...values: string[]): Promise<number>;
  lrem(key: string, count: number, value: string): Promise<number>;
  ltrim(key: string, start: number, stop: number): Promise<unknown>;
  lrange(key: string, start: number, stop: number): Promise<string[]>;
  sadd(key: string, ...members: string[]): Promise<number>;
  srem(key: string, ...members: string[]): Promise<number>;
  smembers(key: string): Promise<string[]>;
  ping(): Promise<string>;
  quit(): Promise<unknown>;
}

let redisClient: RedisLike | null = null;
let redisMode: RedisMode = 'disconnected';
let isRealRedisHealthy = false;

export async function initRedis(redisUrl?: string): Promise<RedisLike> {
  if (redisClient) return redisClient;

  if (redisUrl) {
    const client = new Redis(redisUrl, {
      maxRetriesPerRequest: 2,
      connectTimeout: 4000,
      lazyConnect: true,
      retryStrategy: (times) => (times > 3 ? null : Math.min(times * 250, 1500)),
    });

    client.on('error', (err) => {
      isRealRedisHealthy = false;
      console.error('[Redis] Client error:', err instanceof Error ? err.message : err);
    });

    client.on('ready', () => {
      isRealRedisHealthy = true;
    });

    client.on('close', () => {
      isRealRedisHealthy = false;
    });

    try {
      await client.connect();
      const pong = await client.ping();
      if (pong !== 'PONG') {
        throw new Error(`Unexpected PING response: ${pong}`);
      }
      redisClient = client as unknown as RedisLike;
      redisMode = 'redis';
      isRealRedisHealthy = true;
      console.log('[Redis] Connected to Redis server');
      return redisClient;
    } catch (err) {
      await client.quit().catch(() => {});
      const message = err instanceof Error ? err.message : String(err);
      throw new Error(
        `Failed to connect to Redis at REDIS_URL (${message}). Ensure Redis is running (e.g. "docker compose up -d mongodb redis").`
      );
    }
  }

  redisClient = new RedisMock() as unknown as RedisLike;
  redisMode = 'ioredis-mock';
  isRealRedisHealthy = true;
  console.warn(
    '[Redis] REDIS_URL is not set; using in-memory ioredis-mock (development only, non-persistent across restarts).'
  );
  return redisClient;
}

export function getRedis(): RedisLike {
  if (!redisClient) {
    throw new Error('Redis client accessed before initRedis() completed.');
  }
  return redisClient;
}

export function getRedisMode(): RedisMode {
  return redisMode;
}

export async function checkRedisHealth(): Promise<{ mode: RedisMode; healthy: boolean }> {
  if (!redisClient) {
    return { mode: 'disconnected', healthy: false };
  }
  if (redisMode === 'ioredis-mock') {
    return { mode: 'ioredis-mock', healthy: true };
  }
  try {
    const pong = await redisClient.ping();
    isRealRedisHealthy = pong === 'PONG';
    return { mode: 'redis', healthy: isRealRedisHealthy };
  } catch {
    isRealRedisHealthy = false;
    return { mode: 'redis', healthy: false };
  }
}

export async function closeRedis(): Promise<void> {
  if (!redisClient) return;
  const client = redisClient;
  redisClient = null;
  redisMode = 'disconnected';
  isRealRedisHealthy = false;
  await client.quit().catch(() => {});
}
