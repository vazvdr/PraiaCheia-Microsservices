import { Injectable,} from '@nestjs/common';
import { BeachRepository } from '../beaches/beach.repository';
import { LotacaoService } from '../beaches/lotacao.service';
import { RedisService } from '../redis/redis.service';
import { ClimaService } from '../clima/clima.service';
import { Clima } from '../clima/clima.types';

@Injectable()
export class ListarPraiasUseCase {
    constructor(
        private readonly repository: BeachRepository,
        private readonly redis: RedisService,
        private readonly lotacao: LotacaoService,
        private readonly climaService: ClimaService,
    ) {}
    async listar() {
        const praias = this.repository.listar();
        return Promise.all(
            praias.map(
                async praia => {
                    const chaveUsuarios = `praia:${praia.nome}:usuarios`;
                    const totalUsuarios = await this.redis.scard(chaveUsuarios);
                    const densidade = this.lotacao.calcularDensidade(totalUsuarios,praia);
                    const lotacao = this.lotacao.calcular(totalUsuarios,praia);
                    const chaveClima = `praia:clima:${praia.centro.lat}:${praia.centro.lon}`;
                    let clima = await this.redis.getJson<Clima>(chaveClima);
                    if (!clima) {
                        clima = await this.climaService.buscar(praia.centro.lat, praia.centro.lon);
                        if (clima) {
                            await this.redis.setJson(chaveClima,
                                clima,
                                600,
                            );
                        }
                    }
                    return {
                        ...praia,
                        densidade:
                            `${densidade.toFixed(4)} pessoas/m²`,
                        lotacao,
                        clima,
                    };
                },
            ),
        );
    }
}
