import { Redis } from 'ioredis';
import { env } from './env';

export const redis = new Redis(env.redisUrl, {
    maxRetriesPerRequest: null,
});

redis.on('error', (err) => {
    console.error('❌ Redis connection error:', err.message);
    process.exit(1);
});

redis.on('connect', () => {

    console.log('✅ Redis connected successfully');
});