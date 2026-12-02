import { Injectable } from '@nestjs/common';
import { RedisService } from '../redis/redis.service';

@Injectable()
export class UsuarioEntrouPraiaUseCase {

    constructor(private readonly redis: RedisService) { }

    async executar(payload: any): Promise<void> {
        const chave = `praia:${payload.praia}:usuarios`;
        await this.redis.sadd(chave, payload.usuarioId);
    }
}
