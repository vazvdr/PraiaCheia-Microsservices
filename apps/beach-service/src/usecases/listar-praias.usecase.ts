import { Injectable } from '@nestjs/common';
import { BeachRepository } from '../beaches/beach.repository';
import { RedisService } from '../redis/redis.service';

@Injectable()
export class ListarPraiasUseCase {

  constructor(
    private readonly repository: BeachRepository,
    private readonly redis: RedisService,
  ) { }

  async listar() {
    const praias = this.repository.listar();
    const resultado = await Promise.all(
        praias.map(async praia => {
            const chave = `praia:${praia.nome}:usuarios`;
            const usuarios = await this.redis.scard(chave);
            return {
              ...praia,
              Lotação:
                usuarios,
            };
          },
        ),
      );
    return resultado;
  }
}