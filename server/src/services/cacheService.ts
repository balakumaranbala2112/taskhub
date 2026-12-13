import { getRedis } from '../config/redis.ts';

function userCacheIndexKey(userId: string): string {
  return `taskhub:cache:index:${userId}`;
}

export async function cacheGet<T>(key: string): Promise<T | null> {
  try {
    const raw = await getRedis().get(key);
    if (!raw) return null;
    return JSON.parse(raw) as T;
  } catch (err) {
    console.warn('[Redis] Cache read failed:', err instanceof Error ? err.message : err);
    return null;
  }
}

export async function cacheSet<T>(
  userId: string,
  key: string,
  value: T,
  ttlSeconds = 60
): Promise<void> {
  try {
    const redis = getRedis();
    await redis.setex(key, ttlSeconds, JSON.stringify(value));
    await redis.sadd(userCacheIndexKey(userId), key);
  } catch (err) {
    console.warn('[Redis] Cache write failed:', err instanceof Error ? err.message : err);
  }
}

export async function invalidateUserCache(userId: string): Promise<void> {
  try {
    const redis = getRedis();
    const indexKey = userCacheIndexKey(userId);
    const keys = await redis.smembers(indexKey);
    if (keys.length > 0) {
      await redis.del(...keys);
      await redis.srem(indexKey, ...keys);
    }
  } catch (err) {
    console.warn('[Redis] Cache invalidation failed:', err instanceof Error ? err.message : err);
  }
}

// --- Session Store (JWT Revocation & Active Sessions) ---

export async function storeSession(jti: string, userId: string, ttlSeconds: number): Promise<void> {
  await getRedis().setex(`taskhub:session:${jti}`, ttlSeconds, userId);
}

export async function isSessionActive(jti: string): Promise<boolean> {
  const val = await getRedis().get(`taskhub:session:${jti}`);
  return Boolean(val);
}

export async function revokeSession(jti: string): Promise<void> {
  await getRedis().del(`taskhub:session:${jti}`);
}

// --- Redis Rate Limiting (Fixed Window Counter) ---

export interface RateLimitResult {
  allowed: boolean;
  limit: number;
  remaining: number;
  resetInSeconds: number;
}

export async function checkRateLimit(
  bucketKey: string,
  limit: number,
  windowSeconds: number
): Promise<RateLimitResult> {
  const redis = getRedis();
  const key = `taskhub:ratelimit:${bucketKey}`;
  const count = await redis.incr(key);
  if (count === 1) {
    await redis.expire(key, windowSeconds);
  }
  const ttl = await redis.ttl(key);
  const resetInSeconds = ttl > 0 ? ttl : windowSeconds;
  return {
    allowed: count <= limit,
    limit,
    remaining: Math.max(0, limit - count),
    resetInSeconds,
  };
}

// --- Command Palette (⌘K) Recent Searches in Redis Lists ---

export async function pushRecentSearch(userId: string, query: string): Promise<string[]> {
  const trimmed = query.trim();
  if (!trimmed) return getRecentSearches(userId);
  try {
    const redis = getRedis();
    const key = `taskhub:searches:${userId}`;
    await redis.lrem(key, 0, trimmed);
    await redis.lpush(key, trimmed);
    await redis.ltrim(key, 0, 5);
    await redis.expire(key, 60 * 60 * 24 * 14);
    return redis.lrange(key, 0, 5);
  } catch (err) {
    console.warn('[Redis] Failed to store recent search:', err instanceof Error ? err.message : err);
    return [];
  }
}

export async function getRecentSearches(userId: string): Promise<string[]> {
  try {
    return await getRedis().lrange(`taskhub:searches:${userId}`, 0, 5);
  } catch (err) {
    console.warn('[Redis] Failed to fetch recent searches:', err instanceof Error ? err.message : err);
    return [];
  }
}

// --- Notification Read Watermark in Redis ---

export async function setNotificationsReadAt(userId: string, isoTimestamp: string): Promise<void> {
  await getRedis().setex(`taskhub:notif_read:${userId}`, 60 * 60 * 24 * 30, isoTimestamp);
}

export async function getNotificationsReadAt(userId: string): Promise<string | null> {
  try {
    return await getRedis().get(`taskhub:notif_read:${userId}`);
  } catch (err) {
    console.warn('[Redis] Failed to fetch notification watermark:', err instanceof Error ? err.message : err);
    return null;
  }
}
