/*import {
    Injectable,
    OnModuleDestroy,
    OnModuleInit,
} from '@nestjs/common';

import {
    createClient,
    RedisClientType,
} from 'redis';

@Injectable()
export class RedisService
    implements
        OnModuleInit,
        OnModuleDestroy {
    private client!: RedisClientType;

    async onModuleInit() {
        this.client =
            createClient({
                url:
                    process.env.REDIS_URL ??
                    'redis://localhost:6379',
            });
        this.client.on(
            'error',
            error => {
                console.log(
                    'Redis error:',
                    error,
                );
            },
        );
        await this.client.connect();
    }
    async onModuleDestroy() {
        await this.client.quit();
    }
    async incrementar(
        chave: string,
    ) {
        return await this.client.incr(
            chave,
        );
    }
    async expirar(
        chave: string,
        segundos: number,
    ) {
        return await this.client.expire(
            chave,
            segundos,
        );
    }
    async ttl(
        chave: string,
    ) {
        return await this.client.ttl(
            chave,
        );
    }
    async deletar(
        chave: string,
    ) {
        return await this.client.del(
            chave,
        );
    }
}*/