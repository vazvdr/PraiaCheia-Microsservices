import { Injectable, Logger } from '@nestjs/common';
import { RedisService } from '../redis/redis.service';

@Injectable()
export class UsuarioSaiuPraiaUseCase {
    private readonly logger = new Logger(UsuarioSaiuPraiaUseCase.name);

    constructor(private readonly redis: RedisService) { }

    async executar(payload: any, messageId: string): Promise<boolean> {
        if (await this.redis.mensagemProcessada(messageId)) {
            this.logger.warn(`Evento duplicado ignorado | messageId: ${messageId}`);
            return false;
        }

        const chave = `praia:${payload.praia}:usuarios`;
        const removidos = await this.redis.srem(chave, payload.usuarioId);
        this.logger.log(`Saída processada | praia: ${payload.praia} | usuarioId: ${payload.usuarioId} | removidos: ${removidos} | messageId: ${messageId}`);
        await this.redis.registrarMensagemProcessada(messageId);
        return true;
    }
}
