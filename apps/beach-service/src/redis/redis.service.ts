import { Injectable, OnModuleDestroy, OnModuleInit } from '@nestjs/common';
import { createClient, RedisClientType } from 'redis';

@Injectable()
export class RedisService implements OnModuleInit, OnModuleDestroy {
    private client!: RedisClientType;

    async onModuleInit() {
        this.client = createClient({ url: process.env.REDIS_URL ?? 'redis://localhost:6379' });
        this.client.on('error', error => console.log('Redis error:', error));
        await this.client.connect();
    }

    async onModuleDestroy() {
        await this.client.quit();
    }
    async set(key: string, value: string, ttl?: number) {
        if (ttl) {
            await this.client.set(key, value, { EX: ttl });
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
    async sadd(key: string, member: string) {
        await this.client.sAdd(key, member);
    }
    async srem(key: string, member: string): Promise<number> {
        return await this.client.sRem(key, member);
    }
    async scard(key: string) {
        return await this.client.sCard(key);
    }
    async smembers(key: string) {
        return await this.client.sMembers(key);
    }
    async setJson(key: string, value: unknown, ttl?: number) {
        await this.set(key, JSON.stringify(value), ttl);
    }
    async getJson<T>(key: string): Promise<T | null> {
        const value = await this.get(key);
        if (!value) return null;
        return JSON.parse(value) as T;
    }
    async mensagemProcessada(messageId: string): Promise<boolean> {
        return (await this.get(`idempotencia:beach-service:${messageId}`)) !== null;
    }
    async registrarMensagemProcessada(messageId: string): Promise<void> {
        await this.set(`idempotencia:beach-service:${messageId}`, '1', 2592000);
    }
}
