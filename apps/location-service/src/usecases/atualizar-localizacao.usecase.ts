import { Injectable } from '@nestjs/common';
import { PRAIAS, RabbitMQCenter } from '@app/common';
import { LocalizacaoDto } from '../dto/localizacao.dto';
import { RedisService } from '../redis/redis.service';

@Injectable()
export class AtualizarLocalizacaoUseCase {
    private readonly distanciaMinimaMetros = 50;

    constructor(
        private readonly rabbitMQ: RabbitMQCenter,
        private readonly redis: RedisService,
    ) { }

    async executar(dto: LocalizacaoDto) {
        const chaveLocalizacao = `location:user:${dto.usuarioId}`;
        const chavePraia = `location:user:${dto.usuarioId}:praia`;
        const chaveUltimaLocalizacao = `location:user:${dto.usuarioId}:ultima-localizacao-praia`;
        await this.redis.set(chaveLocalizacao, JSON.stringify(dto), 60);
        const praiaAtual = this.buscarPraia(dto.latitude, dto.longitude);
        const praiaAnterior = await this.redis.get(chavePraia);
        const timestamp = new Date().toISOString();
        if (praiaAtual && !praiaAnterior) {
            await this.redis.set(chavePraia, praiaAtual.nome);
            const payload = {
                usuarioId: dto.usuarioId,
                praia: praiaAtual.nome,
                latitude: dto.latitude,
                longitude: dto.longitude,
                timestamp,
            };
            try {
                await this.rabbitMQ.publish('usuario.entrou.praia', payload);
                await this.redis.set(
                    chaveUltimaLocalizacao,
                    JSON.stringify({
                        latitude: dto.latitude,
                        longitude: dto.longitude,
                    }),
                );
            } catch (error) {
                await this.redis.del(chavePraia);
                throw error;
            }
        } else if (praiaAtual && praiaAnterior === praiaAtual.nome) {
            const ultimaLocalizacao = await this.redis.get(chaveUltimaLocalizacao);
            if (!ultimaLocalizacao) {
                await this.publicarEntrada(praiaAtual.nome, dto, timestamp);
                await this.redis.set(
                    chaveUltimaLocalizacao,
                    JSON.stringify({
                        latitude: dto.latitude,
                        longitude: dto.longitude,
                    }),
                );
            } else {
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
                if (distancia >= this.distanciaMinimaMetros) {
                    await this.publicarEntrada(praiaAtual.nome, dto, timestamp);
                    await this.redis.set(
                        chaveUltimaLocalizacao,
                        JSON.stringify({
                            latitude: dto.latitude,
                            longitude: dto.longitude,
                        }),
                    );
                }
            }
        } else if (!praiaAtual && praiaAnterior) {
            await this.redis.del(chavePraia);
            const payload = {
                usuarioId: dto.usuarioId,
                praia: praiaAnterior,
                latitude: dto.latitude,
                longitude: dto.longitude,
                timestamp,
            };
            try {
                await this.rabbitMQ.publish('usuario.saiu.praia', payload);
                await this.redis.del(chaveUltimaLocalizacao);
            } catch (error) {
                await this.redis.set(chavePraia, praiaAnterior);
                throw error;
            }
        }
        return {
            sucesso: true,
            praia: praiaAtual?.nome ?? null,
        };
    }

    private async publicarEntrada(praia: string, dto: LocalizacaoDto, timestamp: string) {
        await this.rabbitMQ.publish('usuario.entrou.praia', {
            usuarioId: dto.usuarioId,
            praia,
            latitude: dto.latitude,
            longitude: dto.longitude,
            timestamp,
        });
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
