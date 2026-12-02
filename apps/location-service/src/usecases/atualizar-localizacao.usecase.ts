
import { Injectable, Logger } from '@nestjs/common';
import { PRAIAS, RabbitMQService } from '@app/common';
import { LocalizacaoDto } from '../dto/localizacao.dto';
import { RedisService } from '../redis/redis.service';

@Injectable()
export class AtualizarLocalizacaoUseCase {

    private readonly logger = new Logger(AtualizarLocalizacaoUseCase.name);

    constructor(
        private readonly rabbitMQ: RabbitMQService,
        private readonly redis: RedisService,
    ) { }

    async executar(dto: LocalizacaoDto) {
        const chaveLocalizacao = `location:user:${dto.usuarioId}`;
        const chavePraia = `location:user:${dto.usuarioId}:praia`;

        await this.redis.set(chaveLocalizacao, JSON.stringify(dto), 60);

        const localizacaoRedis = await this.redis.get(chaveLocalizacao);

        if (!localizacaoRedis) {
            this.logger.error(`Localização não encontrada no Redis | chave: ${chaveLocalizacao}`);
        }

        const praiaAtual = this.buscarPraia(dto.latitude, dto.longitude);
        const praiaAnterior = await this.redis.get(chavePraia);

        this.logger.log(
            `Verificando localização | usuarioId: ${dto.usuarioId} | praiaAtual: ${praiaAtual?.nome ?? 'Nenhuma'} | praiaAnterior: ${praiaAnterior ?? 'Nenhuma'}`,
        );

        if (praiaAtual && !praiaAnterior) {
            await this.redis.set(chavePraia, praiaAtual.nome);

            const payload = {
                usuarioId: dto.usuarioId,
                praia: praiaAtual.nome,
                latitude: dto.latitude,
                longitude: dto.longitude,
                timestamp: new Date().toISOString(),
            };

            this.logger.log(
                `Publicando evento usuario.entrou.praia | usuarioId: ${dto.usuarioId} | praia: ${praiaAtual.nome}`,
            );

            try {
                await this.rabbitMQ.publish('usuario.entrou.praia', payload);

                this.logger.log(
                    `Evento usuario.entrou.praia enviado ao RabbitMQ | usuarioId: ${dto.usuarioId} | praia: ${praiaAtual.nome}`,
                );
            } catch (error) {
                this.logger.error(
                    `Falha ao publicar usuario.entrou.praia | usuarioId: ${dto.usuarioId} | praia: ${praiaAtual.nome}`,
                    error instanceof Error ? error.stack : String(error),
                );
                throw error;
            }
        }

        if (praiaAtual && praiaAnterior === praiaAtual.nome) {
            await this.redis.set(chavePraia, praiaAtual.nome);
        }

        if (!praiaAtual && praiaAnterior) {
            await this.redis.del(chavePraia);

            const payload = {
                usuarioId: dto.usuarioId,
                praia: praiaAnterior,
                latitude: dto.latitude,
                longitude: dto.longitude,
                timestamp: new Date().toISOString(),
            };

            this.logger.log(
                `Publicando evento usuario.saiu.praia | usuarioId: ${dto.usuarioId} | praia: ${praiaAnterior}`,
            );

            try {
                await this.rabbitMQ.publish('usuario.saiu.praia', payload);

                this.logger.log(
                    `Evento usuario.saiu.praia enviado ao RabbitMQ | usuarioId: ${dto.usuarioId} | praia: ${praiaAnterior}`,
                );
            } catch (error) {
                this.logger.error(
                    `Falha ao publicar usuario.saiu.praia | usuarioId: ${dto.usuarioId} | praia: ${praiaAnterior}`,
                    error instanceof Error ? error.stack : String(error),
                );
                throw error;
            }
        }

        return {
            sucesso: true,
            praia: praiaAtual?.nome ?? null,
        };
    }

    private buscarPraia(latitude: number, longitude: number) {
        return PRAIAS.find(praia => {
            const distancia = Math.sqrt(
                Math.pow(latitude - praia.centro.lat, 2) +
                Math.pow(longitude - praia.centro.lon, 2),
            );

            return distancia <= 0.01;
        });
    }
}
