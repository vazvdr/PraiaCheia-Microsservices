
import { Injectable, Logger } from '@nestjs/common';
import { RedisService } from '../redis/redis.service';

@Injectable()
export class UsuarioEntrouPraiaUseCase {
    private readonly logger = new Logger(UsuarioEntrouPraiaUseCase.name);
    private readonly tempoExpiracao = 10 * 60 * 60 * 1000;

    constructor(private readonly redis: RedisService) { }

    async executar(payload: any, messageId: string): Promise<boolean> {
        if (await this.redis.mensagemProcessada(messageId)) {
            this.logger.warn(`Evento duplicado ignorado | praia: ${payload.praia} | usuarioId: ${payload.usuarioId} | messageId: ${messageId}`);
            return false;
        }

        const entradaEm = payload.timestamp
            ? new Date(payload.timestamp)
            : new Date();

        if (Number.isNaN(entradaEm.getTime())) {
            throw new Error('Timestamp inválido no evento de entrada da praia');
        }

        const associado = await this.redis.adicionarUsuarioPraia(
            payload.praia,
            payload.usuarioId,
            entradaEm.toISOString(),
        );

        await this.redis.registrarMensagemProcessada(messageId);

        const totalUsuarios = await this.redis.contarUsuariosPraia(payload.praia);

        if (!associado) {
            this.logger.warn(`Evento expirado antes do processamento | praia: ${payload.praia} | usuarioId: ${payload.usuarioId} | messageId: ${messageId}`);
            return false;
        }

        const expiraEm = new Date(entradaEm.getTime() + this.tempoExpiracao);

        this.logger.log(
            `Usuário entrou/renovou localização na praia | praia: ${payload.praia} | usuarioId: ${payload.usuarioId} | recebido em: ${entradaEm.toLocaleString('pt-BR', { timeZone: 'America/Sao_Paulo' })} | expiração prevista: ${expiraEm.toLocaleString('pt-BR', { timeZone: 'America/Sao_Paulo' })} | usuários na praia: ${totalUsuarios} | messageId: ${messageId}`,
        );

        return true;
    }
}
