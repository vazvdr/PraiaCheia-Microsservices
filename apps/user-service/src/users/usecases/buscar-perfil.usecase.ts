import { Injectable, NotFoundException } from '@nestjs/common';
import { UserRepository } from '../user.repository';

@Injectable()
export class BuscarPerfilUseCase {

  constructor(
    private readonly userRepository:
      UserRepository,
  ) {}

  async buscar(
    userId: string,
  ) {
    const usuario =
      await this.userRepository.buscarPerfil(
        userId,
      );

    if (!usuario) {
      throw new NotFoundException(
        'Usuário não encontrado',
      );
    }

    return usuario;
  }
}