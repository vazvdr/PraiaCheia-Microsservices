import { Injectable, Logger } from '@nestjs/common';
import { RedisService } from '../redis/redis.service';

@Injectable()
export class UsuarioEntrouPraiaUseCase {

    private readonly logger = new Logger(UsuarioEntrouPraiaUseCase.name);

    constructor(private readonly redis: RedisService) { }

    async executar(payload: any): Promise<void> {
        const chave = `praia:${payload.praia}:usuarios`;

        await this.redis.sadd(chave, payload.usuarioId);

        this.logger.log(
            `Usuário ${payload.usuarioId} registrado na praia ${payload.praia}`,
        );
    }
}
