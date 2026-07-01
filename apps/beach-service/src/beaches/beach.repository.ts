import { Injectable } from '@nestjs/common';
import { PRAIAS } from '@app/common';

@Injectable()
export class BeachRepository {

  listar() {
    return PRAIAS;
  }

}