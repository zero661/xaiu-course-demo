/**
 * 缓存层：优先 Redis（配置 REDIS_URL 时启用）；未配置时自动降级为进程内 Map 缓存。
 * 用于课程统计、监控分析等读多写少的接口，降低数据库压力。
 */
import { config } from '../config.js';

const memory = new Map();
let redisClient = null;
let redisReady = false;

export async function initCache() {
  if (!config.redisUrl) {
    console.log('[cache] 未配置 REDIS_URL，使用内存缓存');
    return;
  }
  try {
    const { createClient } = await import('redis');
    redisClient = createClient({ url: config.redisUrl });
    redisClient.on('error', (e) => console.warn('[cache] Redis 错误:', e.message));
    await redisClient.connect();
    redisReady = true;
    console.log('[cache] Redis 已连接');
  } catch (e) {
    console.warn('[cache] Redis 连接失败，降级为内存缓存:', e.message);
    redisReady = false;
  }
}

export async function cacheGet(key) {
  if (redisReady) {
    const val = await redisClient.get(key);
    return val ? JSON.parse(val) : null;
  }
  const item = memory.get(key);
  if (!item) return null;
  if (item.expireAt && item.expireAt < Date.now()) {
    memory.delete(key);
    return null;
  }
  return item.value;
}

export async function cacheSet(key, value, ttl = config.cacheTtl) {
  if (redisReady) {
    await redisClient.set(key, JSON.stringify(value), { EX: ttl });
    return;
  }
  memory.set(key, { value, expireAt: Date.now() + ttl * 1000 });
}

export async function cacheDel(pattern) {
  if (redisReady) {
    const keys = await redisClient.keys(pattern);
    if (keys.length) await redisClient.del(keys);
    return;
  }
  for (const key of [...memory.keys()]) {
    if (key.startsWith(pattern.replace('*', ''))) memory.delete(key);
  }
}

export function cacheStatus() {
  return { driver: redisReady ? 'redis' : 'memory', size: memory.size };
}
