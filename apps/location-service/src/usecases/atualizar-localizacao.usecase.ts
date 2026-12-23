
import { Injectable, Logger } from '@nestjs/common';
import { PRAIAS, RabbitMQCenter } from '@app/common';
import { LocalizacaoDto } from '../dto/localizacao.dto';
import { RedisService } from '../redis/redis.service';

type OrigemLocalizacao = 'foreground' | 'background' | 'unknown';

@Injectable()
export class AtualizarLocalizacaoUseCase {
    private readonly logger = new Logger(AtualizarLocalizacaoUseCase.name);
    private readonly distanciaMinimaMetros = 50;

    constructor(
        private readonly rabbitMQ: RabbitMQCenter,
        private readonly redis: RedisService,
    ) { }

    async executar(
        dto: LocalizacaoDto,
        origem: OrigemLocalizacao = 'unknown',
    ) {
        const chaveLocalizacao = `location:user:${dto.usuarioId}`;
        const chavePraia = `location:user:${dto.usuarioId}:praia`;
        const chaveUltimaLocalizacao = `location:user:${dto.usuarioId}:ultima-localizacao-praia`;

        const timestamp = new Date().toISOString();
        const praiaAtual = this.buscarPraia(dto.latitude, dto.longitude);

        this.logger.log(
            `Localização recebida | usuarioId: ${dto.usuarioId} | origem: ${origem} | latitude: ${dto.latitude} | longitude: ${dto.longitude} | praia identificada: ${praiaAtual?.nome ?? 'fora de praia'}`,
        );

        return await this.redis.executarComBloqueio(
            `location:user:${dto.usuarioId}`,
            async () => {
                await this.redis.set(chaveLocalizacao, JSON.stringify(dto), 60);

                const praiaAnterior = await this.redis.get(chavePraia);

                if (praiaAnterior && praiaAtual && praiaAnterior !== praiaAtual.nome) {
                    await this.publicarSaida(
                        praiaAnterior,
                        dto,
                        timestamp,
                        origem,
                    );

                    await this.redis.del(chavePraia);
                    await this.redis.del(chaveUltimaLocalizacao);

                    this.logger.log(
                        `Mudança de praia | usuarioId: ${dto.usuarioId} | saiu: ${praiaAnterior} | entrou: ${praiaAtual.nome} | origem: ${origem}`,
                    );

                    await this.registrarEntrada(
                        praiaAtual.nome,
                        dto,
                        timestamp,
                        origem,
                        chavePraia,
                        chaveUltimaLocalizacao,
                    );
                } else if (praiaAtual && !praiaAnterior) {
                    await this.registrarEntrada(
                        praiaAtual.nome,
                        dto,
                        timestamp,
                        origem,
                        chavePraia,
                        chaveUltimaLocalizacao,
                    );
                } else if (praiaAtual && praiaAnterior === praiaAtual.nome) {
                    await this.verificarRenovacao(
                        praiaAtual.nome,
                        dto,
                        timestamp,
                        origem,
                        chaveUltimaLocalizacao,
                    );
                } else if (!praiaAtual && praiaAnterior) {
                    await this.publicarSaida(
                        praiaAnterior,
                        dto,
                        timestamp,
                        origem,
                    );

                    await this.redis.del(chavePraia);
                    await this.redis.del(chaveUltimaLocalizacao);

                    this.logger.log(
                        `Usuário saiu da praia | usuarioId: ${dto.usuarioId} | praia: ${praiaAnterior} | origem: ${origem} | horário: ${timestamp}`,
                    );
                }

                return {
                    sucesso: true,
                    praia: praiaAtual?.nome ?? null,
                };
            },
        );
    }

    private async registrarEntrada(
        praia: string,
        dto: LocalizacaoDto,
        timestamp: string,
        origem: OrigemLocalizacao,
        chavePraia: string,
        chaveUltimaLocalizacao: string,
    ): Promise<void> {
        await this.redis.set(chavePraia, praia);

        try {
            await this.rabbitMQ.publish('usuario.entrou.praia', {
                usuarioId: dto.usuarioId,
                praia,
                latitude: dto.latitude,
                longitude: dto.longitude,
                timestamp,
            });
        } catch (error) {
            await this.redis.del(chavePraia);
            throw error;
        }

        await this.redis.set(
            chaveUltimaLocalizacao,
            JSON.stringify({
                latitude: dto.latitude,
                longitude: dto.longitude,
            }),
        );

        this.logger.log(
            `Usuário entrou na praia | usuarioId: ${dto.usuarioId} | praia: ${praia} | origem: ${origem} | horário: ${timestamp}`,
        );
    }

    private async verificarRenovacao(
        praia: string,
        dto: LocalizacaoDto,
        timestamp: string,
        origem: OrigemLocalizacao,
        chaveUltimaLocalizacao: string,
    ): Promise<void> {
        const ultimaLocalizacao = await this.redis.get(chaveUltimaLocalizacao);

        if (!ultimaLocalizacao) {
            await this.publicarEntrada(praia, dto, timestamp);

            await this.redis.set(
                chaveUltimaLocalizacao,
                JSON.stringify({
                    latitude: dto.latitude,
                    longitude: dto.longitude,
                }),
            );

            this.logger.log(
                `Localização renovada | usuarioId: ${dto.usuarioId} | praia: ${praia} | motivo: coordenada anterior indisponível | origem: ${origem}`,
            );

            return;
        }

        const coordenadas = JSON.parse(ultimaLocalizacao) as {
            latitude: number;
            longitude: number;
        };

        const distancia = this.calcularDistancia(
            coordenadas.latitude,
            coordenadas.longitude,
            dto.latitude,
            dto.longitude,
        );

        if (distancia < this.distanciaMinimaMetros) {
            this.logger.log(
                `Renovação não publicada | usuarioId: ${dto.usuarioId} | praia: ${praia} | deslocamento: ${distancia.toFixed(2)}m | mínimo: ${this.distanciaMinimaMetros}m | origem: ${origem}`,
            );

            return;
        }

        await this.publicarEntrada(praia, dto, timestamp);

        await this.redis.set(
            chaveUltimaLocalizacao,
            JSON.stringify({
                latitude: dto.latitude,
                longitude: dto.longitude,
            }),
        );

        this.logger.log(
            `Localização renovada | usuarioId: ${dto.usuarioId} | praia: ${praia} | deslocamento: ${distancia.toFixed(2)}m | origem: ${origem}`,
        );
    }

    private async publicarEntrada(
        praia: string,
        dto: LocalizacaoDto,
        timestamp: string,
    ): Promise<void> {
        await this.rabbitMQ.publish('usuario.entrou.praia', {
            usuarioId: dto.usuarioId,
            praia,
            latitude: dto.latitude,
            longitude: dto.longitude,
            timestamp,
        });
    }

    private async publicarSaida(
        praia: string,
        dto: LocalizacaoDto,
        timestamp: string,
        origem: OrigemLocalizacao,
    ): Promise<void> {
        await this.rabbitMQ.publish('usuario.saiu.praia', {
            usuarioId: dto.usuarioId,
            praia,
            latitude: dto.latitude,
            longitude: dto.longitude,
            timestamp,
        });

        this.logger.log(
            `Evento de saída publicado | usuarioId: ${dto.usuarioId} | praia: ${praia} | origem: ${origem} | horário: ${timestamp}`,
        );
    }

    private calcularDistancia(
        latitude1: number,
        longitude1: number,
        latitude2: number,
        longitude2: number,
    ): number {
        const raioTerra = 6371000;
        const radianos = (graus: number) => graus * Math.PI / 180;
        const diferencaLatitude = radianos(latitude2 - latitude1);
        const diferencaLongitude = radianos(longitude2 - longitude1);

        const a =
            Math.sin(diferencaLatitude / 2) ** 2 +
            Math.cos(radianos(latitude1)) *
            Math.cos(radianos(latitude2)) *
            Math.sin(diferencaLongitude / 2) ** 2;

        return raioTerra * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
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
