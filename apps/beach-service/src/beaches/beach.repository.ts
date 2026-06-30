import { Injectable } from '@nestjs/common';
import praias from '../data/praias.json';

@Injectable()
export class BeachRepository {

  listar() {
    return praias;
  }

}