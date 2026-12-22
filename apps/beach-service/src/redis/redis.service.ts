import { Injectable, OnModuleDestroy, OnModuleInit, Logger } from '@nestjs/common';
import { createClient, RedisClientType } from 'redis';

@Injectable()
export class RedisService implements OnModuleDestroy, OnModuleInit {
    private readonly logger = new Logger(RedisService.name);
    private client!: RedisClientType;

    private readonly ttlUsuarioPraia = 36000;

    async onModuleInit() {
        this.client = createClient({
            url: process.env.REDIS_URL ?? 'redis://localhost:6379',
        });
        this.client.on('error', error => this.logger.error(`Redis error: ${error.message}`));
        await this.client.connect();
        this.logger.log('Conexão com Redis estabelecida');
    }

    async onModuleDestroy() {
        if (this.client?.isOpen) {
            await this.client.quit();
        }
    }

    private chaveUsuarioPraia(praia: string, usuarioId: string): string {
        return `praia:${praia}:usuario:${usuarioId}`;
    }

    async set(key: string, value: string, ttl?: number): Promise<void> {
        if (ttl) {
            await this.client.set(key, value, { EX: ttl });
        } else {
            await this.client.set(key, value);
        }
    }

    async get(key: string): Promise<string | null> {
        return await this.client.get(key);
    }

    async del(key: string): Promise<number> {
        return await this.client.del(key);
    }

    async sadd(key: string, member: string): Promise<void> {
        await this.client.sAdd(key, member);
    }

    async srem(key: string, member: string): Promise<number> {
        return await this.client.sRem(key, member);
    }

    async scard(key: string): Promise<number> {
        return await this.client.sCard(key);
    }

    async smembers(key: string): Promise<string[]> {
        return await this.client.sMembers(key);
    }

    async setJson(key: string, value: unknown, ttl?: number): Promise<void> {
        await this.set(key, JSON.stringify(value), ttl);
    }

    async getJson<T>(key: string): Promise<T | null> {
        const value = await this.get(key);
        if (!value) {
            return null;
        }
        return JSON.parse(value) as T;
    }

    async mensagemProcessada(messageId: string): Promise<boolean> {
        return (await this.get(`idempotencia:beach-service:${messageId}`)) !== null;
    }

    async registrarMensagemProcessada(messageId: string): Promise<void> {
        await this.set(`idempotencia:beach-service:${messageId}`, '1', 2592000);
    }

    async adicionarUsuarioPraia(
        praia: string,
        usuarioId: string,
        timestamp?: string,
    ): Promise<boolean> {
        const recebidoEm = timestamp ? new Date(timestamp).getTime() : Date.now();

        if (!Number.isFinite(recebidoEm)) {
            throw new Error('Timestamp inválido no evento de entrada da praia');
        }

        const tempoRestante = Math.floor(
            (recebidoEm + this.ttlUsuarioPraia * 1000 - Date.now()) / 1000,
        );
        if (tempoRestante <= 0) {
            return false;
        }
        await this.set(
            this.chaveUsuarioPraia(praia, usuarioId),
            '1',
            tempoRestante,
        );
        return true;
    }

    async renovarUsuarioPraia(
        praia: string,
        usuarioId: string,
        timestamp?: string,
    ): Promise<boolean> {
        return await this.adicionarUsuarioPraia(praia, usuarioId, timestamp);
    }

    async removerUsuarioPraia(praia: string, usuarioId: string): Promise<void> {
        await this.del(this.chaveUsuarioPraia(praia, usuarioId));
    }

    async contarUsuariosPraia(praia: string): Promise<number> {
        const padrao = `praia:${praia}:usuario:*`;
        let total = 0;
        for await (const _ of this.client.scanIterator({
            MATCH: padrao,
            COUNT: 100,
        })) {
            total++;
        }
        return total;
    }
}
