import { Injectable, Logger } from '@nestjs/common';
import { RedisService } from '../redis/redis.service';

@Injectable()
export class UsuarioSaiuPraiaUseCase {
    private readonly logger = new Logger(UsuarioSaiuPraiaUseCase.name);

    constructor(private readonly redis: RedisService) { }

    async executar(payload: any, messageId: string): Promise<boolean> {
        const saidaEm = payload.timestamp ? new Date(payload.timestamp) : new Date();
        if (Number.isNaN(saidaEm.getTime())) {
            throw new Error('Timestamp inválido no evento de saída da praia');
        }
        const formatarData = (data: Date) => data.toLocaleString('pt-BR', {
            timeZone: 'America/Sao_Paulo',
        });
        this.logger.log(
            `Evento recebido | tipo: saída | praia: ${payload.praia} | usuarioId: ${payload.usuarioId} | saída em: ${formatarData(saidaEm)} | messageId: ${messageId}`,
        );
        if (await this.redis.mensagemProcessada(messageId)) {
            this.logger.warn(
                `Saída duplicada ignorada | praia: ${payload.praia} | usuarioId: ${payload.usuarioId} | messageId: ${messageId}`,
            );
            return false;
        }
        await this.redis.removerUsuarioPraia(payload.praia, payload.usuarioId);
        await this.redis.registrarMensagemProcessada(messageId);
        const processadoEm = new Date();
        this.logger.log(
            `Usuário saiu da praia | praia: ${payload.praia} | usuarioId: ${payload.usuarioId} | saída em: ${formatarData(saidaEm)} | processado em: ${formatarData(processadoEm)} | messageId: ${messageId}`,
        );
        return true;
    }
}
