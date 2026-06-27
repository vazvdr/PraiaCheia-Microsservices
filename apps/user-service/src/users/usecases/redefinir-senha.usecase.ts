import { Injectable, UnauthorizedException } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';

import { RedefinirSenhaDto } from '../../dto/redefinir-senha.dto';
import { UserRepository } from '../user.repository';
import { UserSecurity } from '../user.security';

@Injectable()
export class RedefinirSenhaUseCase {

    constructor(
        private readonly jwtService:
            JwtService,

        private readonly userRepository:
            UserRepository,

        private readonly userSecurity:
            UserSecurity,
    ) { }

    async redefinir(token: string, dto: RedefinirSenhaDto) {
        try {
            const payload = await this.jwtService.verifyAsync(token);
            if (payload.finalidade !== 'recuperar-senha') {
                throw new UnauthorizedException('Token inválido');
            }
            const senhaHash = await this.userSecurity.hash(dto.novaPassword);
            await this.userRepository.atualizar(payload.sub, {
                passwordHash:
                    senhaHash,
            },
            );
            return {
                mensagem: 'Senha redefinida com sucesso.',
            };
        } catch {
            throw new UnauthorizedException(
                'Token expirado ou inválido.',
            );
        }
    }
}