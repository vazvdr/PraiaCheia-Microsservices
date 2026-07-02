import { Injectable } from '@nestjs/common';
import { BeachRepository } from '../beaches/beach.repository';
import { LotacaoService } from '../beaches/lotacao.service';
import { RedisService } from '../redis/redis.service';

@Injectable()
export class ListarPraiasUseCase {

  constructor(
    private readonly repository: BeachRepository,
    private readonly redis: RedisService,
    private readonly lotacao: LotacaoService,
  ) { }

  async listar() {
    const praias = this.repository.listar();
    return Promise.all(praias.map(async praia => {
        const chave = `praia:${praia.nome}:usuarios`;
        const totalUsuarios = await this.redis.scard(chave);
        const densidade = this.lotacao.calcularDensidade(totalUsuarios, praia);
        return {
          ...praia,
          densidade:`${densidade.toFixed(4)} pessoas/m²`,
          lotacao:this.lotacao.calcular(totalUsuarios,praia),
        };
      }),
    );
  }
}