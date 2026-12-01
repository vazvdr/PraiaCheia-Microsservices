import { Injectable, OnModuleDestroy, OnModuleInit } from '@nestjs/common';
import { createClient, RedisClientType } from 'redis';

@Injectable()
export class RedisService implements OnModuleInit, OnModuleDestroy {
    private client!: RedisClientType;

    async onModuleInit() {
        this.client = createClient({ url: process.env.REDIS_URL ?? 'redis://localhost:6379' });
        this.client.on('error', error => console.error('Redis error:', error));
        await this.client.connect();
    }
    async onModuleDestroy() {
        if (this.client?.isOpen) await this.client.quit();
    }
    async incrementar(chave: string) {
        return this.client.incr(chave);
    }
    async incrementarComExpiracao(chave: string, segundos: number): Promise<number> {
        const script = `
      local total = redis.call('INCR', KEYS[1])
      if total == 1 then
        redis.call('EXPIRE', KEYS[1], ARGV[1])
      end
      return total
    `;
        return Number(await this.client.eval(script, { keys: [chave], arguments: [String(segundos)] }));
    }
    async expirar(chave: string, segundos: number) {
        return this.client.expire(chave, segundos);
    }
    async ttl(chave: string) {
        return this.client.ttl(chave);
    }
    async obter(chave: string) {
        return this.client.get(chave);
    }
    async definirComExpiracao(chave: string, valor: string, segundos: number) {
        return this.client.set(chave, valor, { EX: segundos });
    }
    async deletar(chave: string) {
        return this.client.del(chave);
    }
}