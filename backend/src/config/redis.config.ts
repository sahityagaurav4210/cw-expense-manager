import Redis from 'ioredis';
import { logger } from './logger.config';

export const REDIS_KEY_PREFIX = 'cw-expense-tracker:';

export const stripRedisPrefix = (key: string): string =>
  key.startsWith(REDIS_KEY_PREFIX) ? key.slice(REDIS_KEY_PREFIX.length) : key;

/**
 * Singleton RedisConfig class managing Redis client connection and key prefixing.
 */
export class RedisConfig {
  private static instance: Redis;
  private static publisherInstance: Redis;
  private static readonly KEY_PREFIX = REDIS_KEY_PREFIX;

  private constructor() {}

  public static getInstance(): Redis {
    if (!RedisConfig.instance) {
      const redisHost = process.env.REDIS_HOST || 'localhost';
      const redisPort = parseInt(process.env.REDIS_PORT || '6379', 10);
      const redisPassword = process.env.REDIS_PASSWORD;

      RedisConfig.instance = new Redis({
        password: redisPassword,
        host: redisHost,
        port: redisPort,
        keyPrefix: RedisConfig.KEY_PREFIX,
        retryStrategy(times) {
          const delay = Math.min(times * 100, 2000);
          return delay;
        },
        lazyConnect: true,
      });

      RedisConfig.instance.on('connect', () => {
        logger.info('Connected to Redis service successfully.');
      });

      RedisConfig.instance.on('error', (err) => {
        logger.warn(`Redis connection warning: ${err.message}`);
      });
    }

    return RedisConfig.instance;
  }

  public static getPublisherInstance(): Redis {
    if (!RedisConfig.publisherInstance) {
      const redisHost = process.env.REDIS_HOST || 'localhost';
      const redisPort = parseInt(process.env.REDIS_PORT || '6379', 10);
      const redisPassword = process.env.REDIS_PASSWORD;

      RedisConfig.publisherInstance = new Redis({
        host: redisHost,
        port: redisPort,
        password: redisPassword,
        // No keyPrefix so channel names are exact
        retryStrategy(times) {
          const delay = Math.min(times * 100, 2000);
          return delay;
        },
        lazyConnect: true,
      });

      RedisConfig.publisherInstance.on('connect', () => {
        logger.info('Connected to Redis publisher successfully.');
      });

      RedisConfig.publisherInstance.on('error', (err) => {
        logger.warn(`Redis publisher warning: ${err.message}`);
      });
    }

    return RedisConfig.publisherInstance;
  }
}

export const redisClient = RedisConfig.getInstance();
export const redisPublisher = RedisConfig.getPublisherInstance();
