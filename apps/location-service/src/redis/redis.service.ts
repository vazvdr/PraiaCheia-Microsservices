import { Injectable, Logger, OnModuleDestroy, OnModuleInit } from '@nestjs/common';
import { randomUUID } from 'node:crypto';
import { createClient, RedisClientType } from 'redis';

@Injectable()
export class RedisService implements OnModuleInit, OnModuleDestroy {
    private readonly logger = new Logger(RedisService.name);
    private client!: RedisClientType;

    async onModuleInit() {
        this.client = createClient({
            url: process.env.REDIS_URL ?? 'redis://localhost:6379',
        });

        this.client.on('error', error => {
            this.logger.error(`Redis error: ${error.message}`);
        });

        await this.client.connect();
        this.logger.log('Conexão com Redis estabelecida');
    }

    async set(key: string, value: string, ttl?: number): Promise<void> {
        if (ttl) {
            await this.client.set(key, value, { EX: ttl });
            return;
        }

        await this.client.set(key, value);
    }

    async get(key: string): Promise<string | null> {
        return await this.client.get(key);
    }

    async del(key: string): Promise<number> {
        return await this.client.del(key);
    }

    async executarComBloqueio<T>(
        chave: string,
        executar: () => Promise<T>,
    ): Promise<T> {
        const chaveBloqueio = `lock:${chave}`;
        const identificador = randomUUID();
        const tempoBloqueio = 30000;
        const tentativasMaximas = 100;

        let bloqueado = false;

        for (let tentativa = 0; tentativa < tentativasMaximas; tentativa++) {
            const resultado = await this.client.set(
                chaveBloqueio,
                identificador,
                {
                    NX: true,
                    PX: tempoBloqueio,
                },
            );

            if (resultado === 'OK') {
                bloqueado = true;
                break;
            }

            await new Promise(resolve => setTimeout(resolve, 50));
        }

        if (!bloqueado) {
            throw new Error(`Não foi possível obter o bloqueio Redis: ${chave}`);
        }

        try {
            return await executar();
        } finally {
            const script = `
                if redis.call("GET", KEYS[1]) == ARGV[1] then
                    return redis.call("DEL", KEYS[1])
                end
                return 0
            `;

            await this.client.eval(script, {
                keys: [chaveBloqueio],
                arguments: [identificador],
            });
        }
    }

    async onModuleDestroy() {
        if (this.client?.isOpen) {
            await this.client.quit();
        }
    }
}