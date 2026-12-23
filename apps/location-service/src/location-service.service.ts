
import { Injectable } from '@nestjs/common';
import { LocalizacaoDto } from './dto/localizacao.dto';
import { AtualizarLocalizacaoUseCase } from '../src/usecases/atualizar-localizacao.usecase';

@Injectable()
export class LocationServiceService {
  constructor(
    private readonly atualizarLocalizacaoUseCase: AtualizarLocalizacaoUseCase,
  ) { }

  atualizar(
    dto: LocalizacaoDto,
    origem: 'foreground' | 'background' | 'unknown' = 'unknown',
  ) {
    return this.atualizarLocalizacaoUseCase.executar(dto, origem);
  }
}
