import { Injectable } from '@nestjs/common';
import { ThrottlerStorage } from '@nestjs/throttler';
import { ThrottlerStorageRecord } from '@nestjs/throttler/dist/throttler-storage-record.interface';
import Redis from 'ioredis';
import { ConfigService } from '@nestjs/config';

@Injectable()
export class RedisThrottlerStorageService implements ThrottlerStorage {
    private readonly redis: Redis;

    constructor(configService: ConfigService) {
        this.redis = new Redis({
            host: configService.get('redis.host'),
            port: configService.get('redis.port'),
            password: configService.get('redis.password'),
        });
    }

    async increment(
        key: string,
        ttl: number,
    ): Promise<ThrottlerStorageRecord> {
        const totalHits = await this.redis.incr(key);

        // Set expiry on first hit
        if (totalHits === 1) {
            await this.redis.expire(key, Math.ceil(ttl / 1000));
        }

        const timeToExpire = await this.redis.ttl(key);

        return {
            totalHits,
            timeToExpire: timeToExpire > 0 ? timeToExpire : 0,
        };
    }

    async onModuleDestroy() {
        await this.redis.quit();
    }
}
