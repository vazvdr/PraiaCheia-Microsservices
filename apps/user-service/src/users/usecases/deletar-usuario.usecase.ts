import { Injectable, NotFoundException, UnauthorizedException, BadRequestException } from '@nestjs/common';

import { DeletarContaDto } from '../../dto/deletar-conta.dto';
import { UserRepository } from '../user.repository';
import { UserSecurity } from '../user.security';

@Injectable()
export class DeletarUsuarioUseCase {

  constructor(
    private readonly userRepository:
      UserRepository,

    private readonly userSecurity:
      UserSecurity,
  ) {}

  async deletar(
    id: string,
    dto: DeletarContaDto,
  ) {
    try {
      const usuario =
        await this.userRepository.buscarPorId(
          id,
        );
      if (!usuario) {
        throw new NotFoundException(
          'Usuário não encontrado',
        );
      }
      const senhaValida =
        await this.userSecurity.verificar(
          usuario.passwordHash,
          dto.passwordAtual,
        );
      if (!senhaValida) {
        throw new UnauthorizedException(
          'Senha atual inválida',
        );
      }
      await this.userRepository.deletar(id);
      return {
        mensagem:
          'Conta deletada com sucesso',
      };
    } catch (error) {
      if (
        error instanceof NotFoundException ||
        error instanceof UnauthorizedException
      ) {
        throw error;
      }
      if (error instanceof Error) {
        throw new BadRequestException(
          error.message,
        );
      }
      throw new BadRequestException(
        'Erro ao deletar conta',
      );
    }
  }
}