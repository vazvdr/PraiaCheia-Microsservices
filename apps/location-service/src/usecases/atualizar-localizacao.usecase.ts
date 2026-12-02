import { Injectable } from '@nestjs/common';
import { PRAIAS, RabbitMQService } from '@app/common';
import { LocalizacaoDto } from '../dto/localizacao.dto';
import { RedisService } from '../redis/redis.service';

@Injectable()
export class AtualizarLocalizacaoUseCase {

    constructor(
        private readonly rabbitMQ: RabbitMQService,
        private readonly redis: RedisService,
    ) { }

    async executar(dto: LocalizacaoDto) {
        const chaveLocalizacao = `location:user:${dto.usuarioId}`;
        const chavePraia = `location:user:${dto.usuarioId}:praia`;
        await this.redis.set(chaveLocalizacao, JSON.stringify(dto), 60);
        const praiaAtual = this.buscarPraia(dto.latitude, dto.longitude);
        const praiaAnterior = await this.redis.get(chavePraia);
        if (praiaAtual && !praiaAnterior) {
            await this.redis.set(chavePraia, praiaAtual.nome);
            const payload = {
                usuarioId: dto.usuarioId,
                praia: praiaAtual.nome,
                latitude: dto.latitude,
                longitude: dto.longitude,
                timestamp: new Date().toISOString(),
            };
            try {
                await this.rabbitMQ.publish('usuario.entrou.praia', payload);
            } catch (error) {
                await this.redis.del(chavePraia);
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
            try {
                await this.rabbitMQ.publish('usuario.saiu.praia', payload);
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
