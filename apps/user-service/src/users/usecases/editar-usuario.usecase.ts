import {Injectable, ConflictException, NotFoundException, UnauthorizedException} from '@nestjs/common';
import { Prisma } from '@prisma/client';

import { EditarPerfilDto } from '../../dto/editar-perfil.dto';
import { UserRepository } from '../user.repository';
import { UserSecurity } from '../user.security';

@Injectable()
export class EditarUsuarioUseCase {

  constructor(
    private readonly userRepository:
      UserRepository,

    private readonly userSecurity:
      UserSecurity,
  ) {}

  async editar(id: string, dto: EditarPerfilDto) {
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
    if (
      dto.email &&
      dto.email !== usuario.email
    ) {
      const emailExiste =
        await this.userRepository.buscarPorEmail(
          dto.email,
        );
      if (emailExiste) {
        throw new ConflictException(
          'Email já cadastrado',
        );
      }
    }
    if (
      dto.telefone &&
      dto.telefone !== usuario.telefone
    ) {
      const telefoneExiste =
        await this.userRepository.buscarPorTelefone(
          dto.telefone,
        );
      if (telefoneExiste) {
        throw new ConflictException(
          'Telefone já cadastrado',
        );
      }
    }
    let passwordHash =
      usuario.passwordHash;
    if (dto.novaPassword) {
      passwordHash =
        await this.userSecurity.hash(
          dto.novaPassword,
        );
    }
    try {
      const atualizado =
        await this.userRepository.atualizar(
          id,
          {
            nome:
              dto.nome ??
              usuario.nome,
            email:
              dto.email ??
              usuario.email,
            telefone:
              dto.telefone ??
              usuario.telefone,
            passwordHash,
          },
        );
      return {
        mensagem:
          'Perfil atualizado com sucesso',
        usuario: {
          id: atualizado.id,
          nome: atualizado.nome,
          email: atualizado.email,
          telefone: atualizado.telefone,
        },
      };
    } catch (error) {
      if (
        error instanceof Prisma.PrismaClientKnownRequestError &&
        error.code === 'P2002'
      ) {
        throw new ConflictException(
          'Email ou telefone já cadastrado',
        );
      }
      throw error;
    }
  }
}