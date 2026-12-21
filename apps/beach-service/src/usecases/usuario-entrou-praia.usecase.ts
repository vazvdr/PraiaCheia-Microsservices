import { Injectable, Logger } from '@nestjs/common';
import { RedisService } from '../redis/redis.service';

@Injectable()
export class UsuarioEntrouPraiaUseCase {
    private readonly logger = new Logger(UsuarioEntrouPraiaUseCase.name);

    constructor(private readonly redis: RedisService) { }

    async executar(payload: any, messageId: string): Promise<boolean> {
        this.logger.log(`Evento recebido | tipo: entrada | praia: ${payload.praia} | usuarioId: ${payload.usuarioId} | messageId: ${messageId}`);
        if (await this.redis.mensagemProcessada(messageId)) {
            this.logger.warn(`Entrada duplicada ignorada | praia: ${payload.praia} | usuarioId: ${payload.usuarioId} | messageId: ${messageId}`);
            return false;
        }
        const chave = `praia:${payload.praia}:usuarios`;
        const adicionados = await this.redis.sadd(chave, payload.usuarioId);
        await this.redis.registrarMensagemProcessada(messageId);
        this.logger.log(`Entrada processada | praia: ${payload.praia} | usuarioId: ${payload.usuarioId} | adicionados: ${adicionados} | messageId: ${messageId}`);
        return true;
    }
}
