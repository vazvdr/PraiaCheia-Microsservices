import { Injectable } from '@nestjs/common';
import { RedisService } from '../redis/redis.service';

@Injectable()
export class UsuarioSaiuPraiaUseCase {

    constructor(private readonly redis: RedisService) { }

    async executar(payload: any): Promise<void> {
        const chave = `praia:${payload.praia}:usuarios`;
        await this.redis.srem(chave, payload.usuarioId);
    }
}
