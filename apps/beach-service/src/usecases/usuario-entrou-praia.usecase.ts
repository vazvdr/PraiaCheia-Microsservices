import { Injectable } from '@nestjs/common';
import { RedisService } from '../redis/redis.service';

@Injectable()
export class UsuarioEntrouPraiaUseCase {
    constructor(private readonly redis: RedisService) { }

    async executar(payload: any, messageId: string): Promise<boolean> {
        if (await this.redis.mensagemProcessada(messageId)) return false;
        const chave = `praia:${payload.praia}:usuarios`;
        await this.redis.sadd(chave, payload.usuarioId);
        await this.redis.registrarMensagemProcessada(messageId);
        return true;
    }
}
