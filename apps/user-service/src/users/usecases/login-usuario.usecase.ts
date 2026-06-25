import {Injectable, UnauthorizedException } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';

import { LoginUsuarioDto } from '../../dto/login-usuario.dto';
import { UserRepository } from '../user.repository';
import { UserSecurity } from '../user.security';


@Injectable()
export class LoginUsuarioUseCase {

    private tentativasLogin =
        new Map<string, number>();


    constructor(
        private readonly userRepository:
            UserRepository,

        private readonly userSecurity:
            UserSecurity,

        private readonly jwtService:
            JwtService,
    ) { }


    async login(
        dto: LoginUsuarioDto,
        ip: string,
    ) {

        const tentativas =
            this.tentativasLogin.get(ip) || 0;
        console.log(
            'Tentativas:',
            tentativas,
        );


        if (tentativas >= 3) {
            console.log('BLOQUEADO', ip);
            throw new UnauthorizedException(
                'Muitas tentativas. Tente novamente mais tarde',
            );
        }


        const usuario =
            await this.userRepository.buscarPorEmail(
                dto.email,
            );


        if (!usuario) {

            this.tentativasLogin.set(
                ip,
                tentativas + 1,
            );

            throw new UnauthorizedException(
                'Email ou senha inválidos',
            );
        }

        const senhaValida =
            await this.userSecurity.verificar(
                usuario.passwordHash,
                dto.password,
            );
        if (!senhaValida) {
            this.tentativasLogin.set(
                ip,
                tentativas + 1,
            );
            throw new UnauthorizedException(
                `Senha inválida tentativa ${tentativas + 1}/3`,
            );
        }
        this.tentativasLogin.delete(ip);
        const token =
            await this.jwtService.signAsync({
                sub: usuario.id,
                email: usuario.email,
            });
        return {
            access_token: token,
            usuario: {
                id: usuario.id,
                nome: usuario.nome,
                email: usuario.email,
            },
        };
    }
}