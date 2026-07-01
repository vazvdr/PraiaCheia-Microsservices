import { Injectable, OnModuleDestroy, OnModuleInit } from '@nestjs/common';
import { createClient, RedisClientType } from 'redis';

@Injectable()
export class RedisService
    implements OnModuleInit, OnModuleDestroy {
    private client!: RedisClientType;

    async onModuleInit() {
        this.client = createClient({
            url:
                process.env.REDIS_URL ??
                'redis://localhost:6379',
        });

        this.client.on('error',
            (error) => {
                console.log(
                    'Redis error:',
                    error,
                );
            },
        );
        await this.client.connect();
    }
    async set(key: string, value: string, ttl?: number) {
        if (ttl) {
            await this.client.set(key, value,{EX: ttl});
            return;
        }
        await this.client.set(key, value);
    }
    async get(key: string) {
        return await this.client.get(key);
    }
    async del(key: string) {
        return await this.client.del(key);
    }
    async onModuleDestroy() {
        await this.client.quit();
    }
}