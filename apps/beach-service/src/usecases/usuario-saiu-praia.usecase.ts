
import { Injectable, Logger } from '@nestjs/common';
import { RedisService } from '../redis/redis.service';

@Injectable()
export class UsuarioSaiuPraiaUseCase {

    private readonly logger = new Logger(UsuarioSaiuPraiaUseCase.name);

    constructor(private readonly redis: RedisService) { }

    async executar(payload: any): Promise<void> {
        const chave = `praia:${payload.praia}:usuarios`;

        await this.redis.srem(chave, payload.usuarioId);

        this.logger.log(
            `Usuário ${payload.usuarioId} removido da praia ${payload.praia}`,
        );
    }
}
