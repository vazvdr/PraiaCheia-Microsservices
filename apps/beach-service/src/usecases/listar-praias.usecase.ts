import { Injectable } from '@nestjs/common';
import { BeachRepository } from '../beaches/beach.repository';

@Injectable()
export class ListarPraiasUseCase {

  constructor(
    private readonly repository: BeachRepository,
  ) {}

  listar() {
    return this.repository.listar();
  }

}