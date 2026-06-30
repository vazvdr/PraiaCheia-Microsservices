import { Injectable } from '@nestjs/common';
import { ListarPraiasUseCase } from './usecases/listar-praias.usecase';

@Injectable()
export class BeachServiceService {

  constructor(
    private readonly listarPraiasUseCase:
      ListarPraiasUseCase,
  ) { }

  listarPraias() {
    return this.listarPraiasUseCase.listar();
  }

}