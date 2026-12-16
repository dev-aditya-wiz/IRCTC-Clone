import Redis from 'ioredis';

let redisClient: Redis | null = null;
const memoryStore = new Map<string, { value: string; expiresAt?: number }>();

export function getRedisClient(): Redis | null {
  if (process.env.REDIS_URL) {
    if (!redisClient) {
      redisClient = new Redis(process.env.REDIS_URL, {
        lazyConnect: true,
        maxRetriesPerRequest: 1,
      });
      redisClient.on('error', (err) => {
        console.warn('Redis Client Warning:', err.message);
      });
    }
    return redisClient;
  }
  return null;
}

export async function cacheGet(key: string): Promise<string | null> {
  const client = getRedisClient();
  if (client) {
    try {
      return await client.get(key);
    } catch {
      // Fallback to in-memory
    }
  }

  const item = memoryStore.get(key);
  if (!item) return null;
  if (item.expiresAt && Date.now() > item.expiresAt) {
    memoryStore.delete(key);
    return null;
  }
  return item.value;
}

export async function cacheSet(key: string, value: string, ttlSeconds?: number): Promise<void> {
  const client = getRedisClient();
  if (client) {
    try {
      if (ttlSeconds) {
        await client.set(key, value, 'EX', ttlSeconds);
      } else {
        await client.set(key, value);
      }
      return;
    } catch {
      // Fallback
    }
  }

  const expiresAt = ttlSeconds ? Date.now() + ttlSeconds * 1000 : undefined;
  memoryStore.set(key, { value, expiresAt });
}
