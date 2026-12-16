import Redis from 'ioredis';

let redisClient: Redis | null = null;
type MemoryEntry = { value: string; expiresAt?: number };
const globalForRedis = globalThis as typeof globalThis & {
  __irctcRedisMemoryStore?: Map<string, MemoryEntry>;
};
const memoryStore =
  globalForRedis.__irctcRedisMemoryStore ??
  (globalForRedis.__irctcRedisMemoryStore = new Map<string, MemoryEntry>());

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

export async function acquireNxLock(
  key: string,
  value: string,
  ttlSeconds: number
): Promise<{ acquired: boolean; existingValue: string | null; ttlSeconds: number; backend: 'redis' | 'memory' }> {
  const client = getRedisClient();
  if (client) {
    try {
      const res = await client.set(key, value, 'EX', ttlSeconds, 'NX');
      if (res === 'OK') {
        return { acquired: true, existingValue: value, ttlSeconds, backend: 'redis' };
      }
      const existingValue = await client.get(key);
      const ttl = await client.ttl(key);
      return {
        acquired: false,
        existingValue,
        ttlSeconds: ttl > 0 ? ttl : 0,
        backend: 'redis',
      };
    } catch {
      // Fallback to in-memory store
    }
  }

  const now = Date.now();
  const current = memoryStore.get(key);
  if (current && (!current.expiresAt || current.expiresAt > now)) {
    const remaining = current.expiresAt ? Math.max(0, Math.ceil((current.expiresAt - now) / 1000)) : ttlSeconds;
    return {
      acquired: false,
      existingValue: current.value,
      ttlSeconds: remaining,
      backend: 'memory',
    };
  }

  memoryStore.set(key, { value, expiresAt: now + ttlSeconds * 1000 });
  return { acquired: true, existingValue: value, ttlSeconds, backend: 'memory' };
}

export async function releaseLockIfMatch(key: string, expectedValue?: string): Promise<boolean> {
  const client = getRedisClient();
  if (client) {
    try {
      if (!expectedValue) {
        const deleted = await client.del(key);
        return deleted > 0;
      }
      const lua = `if redis.call("get", KEYS[1]) == ARGV[1] then return redis.call("del", KEYS[1]) else return 0 end`;
      const res = await client.eval(lua, 1, key, expectedValue);
      return Number(res) === 1;
    } catch {
      // Fallback to in-memory
    }
  }

  const current = memoryStore.get(key);
  if (!current) return false;
  if (expectedValue && current.value !== expectedValue) return false;
  memoryStore.delete(key);
  return true;
}

export async function getLockTtl(key: string): Promise<{ exists: boolean; value: string | null; ttlSeconds: number }> {
  const client = getRedisClient();
  if (client) {
    try {
      const [val, ttl] = await Promise.all([client.get(key), client.ttl(key)]);
      if (val !== null) {
        return { exists: true, value: val, ttlSeconds: ttl > 0 ? ttl : 0 };
      }
      return { exists: false, value: null, ttlSeconds: 0 };
    } catch {
      // Fallback
    }
  }

  const now = Date.now();
  const item = memoryStore.get(key);
  if (!item) return { exists: false, value: null, ttlSeconds: 0 };
  if (item.expiresAt && item.expiresAt <= now) {
    memoryStore.delete(key);
    return { exists: false, value: null, ttlSeconds: 0 };
  }
  const ttlSeconds = item.expiresAt ? Math.max(0, Math.ceil((item.expiresAt - now) / 1000)) : 480;
  return { exists: true, value: item.value, ttlSeconds };
}
