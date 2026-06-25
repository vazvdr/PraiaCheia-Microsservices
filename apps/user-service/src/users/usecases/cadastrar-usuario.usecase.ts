import {
    Injectable,
    ConflictException,
} from '@nestjs/common';

import { CadastrarUsuarioDto } from '../../dto/cadastrar-usuario.dto';

import { UserRepository } from '../user.repository';
import { UserSecurity } from '../user.security';
import { UserMapper } from '../user.mapper';



@Injectable()
export class CadastrarUsuarioUseCase {
    constructor(
        private readonly userRepository:
            UserRepository,

        private readonly userSecurity:
            UserSecurity,

        private readonly userMapper:
            UserMapper,

    ) { }

    async cadastrar(dto: CadastrarUsuarioDto) {
        const emailExistente =
            await this.userRepository.buscarPorEmail(
                dto.email,
            );
        if (emailExistente) {
            throw new ConflictException(
                'Email já cadastrado',
            );
        }
        const telefoneExistente =
            await this.userRepository.buscarPorTelefone(
                dto.telefone,
            );
        if (telefoneExistente) {
            throw new ConflictException(
                'Telefone já cadastrado',
            );
        }
        const passwordHash =
            await this.userSecurity.hash(
                dto.password,
            );
        const usuario =
            await this.userRepository.criar({
                nome:
                    dto.nome,
                email:
                    dto.email,
                telefone:
                    dto.telefone,
                passwordHash,
            });
        return this.userMapper.semSenha(
            usuario,
        );
    }
}