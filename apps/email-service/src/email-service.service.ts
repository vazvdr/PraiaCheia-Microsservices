import { Injectable } from '@nestjs/common';
import { EnviarRecuperacaoSenhaUseCase } from './usecases/enviar-recuperacao-senha.usecase';

@Injectable()
export class EmailServiceService {

  constructor(
    private readonly recuperarSenha: EnviarRecuperacaoSenhaUseCase,
  ) { }

  enviarRecuperacaoSenha(email: string, token: string) {
    return this.recuperarSenha.enviar(email, token);
  }
}