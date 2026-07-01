import { Injectable } from '@nestjs/common';
import { PRAIAS } from '@app/common';
import { LocalizacaoDto } from '../dto/localizacao.dto';
import { RabbitMQService } from '@app/common';
import { RedisService } from '../redis/redis.service';

@Injectable()
export class AtualizarLocalizacaoUseCase {

    constructor(
        private readonly rabbitMQ: RabbitMQService,
        private readonly redis: RedisService,
    ) { }

    async executar(dto: LocalizacaoDto) {
        await this.redis.set(
            `location:user:${dto.usuarioId}`,
            JSON.stringify(dto),
            60,
        );
        const localizacaoRedis = await this.redis.get(
                `location:user:${dto.usuarioId}`,
            );
        const praiaAtual = this.buscarPraia(dto.latitude, dto.longitude);
        const chavePraia = `location:user:${dto.usuarioId}:praia`;
        const praiaAnterior = await this.redis.get(chavePraia);

        if (praiaAtual && !praiaAnterior) {
            await this.redis.set(chavePraia, praiaAtual.nome);
            await this.rabbitMQ.publish('usuario.entrou.praia',
                {
                    usuarioId: dto.usuarioId,
                    praia: praiaAtual.nome,
                    latitude: dto.latitude,
                    longitude: dto.longitude,
                    timestamp: new Date().toISOString(),
                },
            );
        }

        if (
            praiaAtual &&
            praiaAnterior === praiaAtual.nome
        ) {
            await this.redis.set(
                chavePraia,
                praiaAtual.nome,
            );
        }

        // Usuário saiu da praia
        if (
            !praiaAtual &&
            praiaAnterior
        ) {
            await this.redis.del(
                chavePraia,
            );
            await this.rabbitMQ.publish(
                'usuario.saiu.praia',
                {
                    usuarioId: dto.usuarioId,
                    praia: praiaAnterior,
                    latitude: dto.latitude,
                    longitude: dto.longitude,
                    timestamp: new Date().toISOString(),
                },
            );
        }
        return {
            sucesso: true,
            praia: praiaAtual?.nome ?? null,
        };
    }
    private buscarPraia(latitude: number, longitude: number) {
        return PRAIAS.find(
            praia => {
                const distancia = Math.sqrt(Math.pow(latitude -praia.centro.lat, 2) +
                        Math.pow(longitude - praia.centro.lon, 2));
                return distancia <= 0.01;
            },
        );
    }
}