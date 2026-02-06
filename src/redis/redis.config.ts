import { CacheModuleOptions } from '@nestjs/cache-manager';
import { redisStore } from 'cache-manager-redis-store';

export const getRedisConfig = async (): Promise<CacheModuleOptions> => {
  const ttl = parseInt(process.env.REDIS_TTL || '3600', 10);

  // If REDIS_URL is provided, use it; otherwise use host/port
  const storeConfig = process.env.REDIS_URL
    ? { url: process.env.REDIS_URL }
    : {
        host: process.env.REDIS_HOST || 'localhost',
        port: parseInt(process.env.REDIS_PORT || '6379', 10),
        password: process.env.REDIS_PASSWORD,
        db: parseInt(process.env.REDIS_DB || '0', 10),
      };

  const store = await redisStore({
    ...storeConfig,
    ttl,
  });

  return {
    store: store as any,
    ttl,
  };
};
