import { Injectable, UnauthorizedException } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { RefreshTokenDto } from '../../dto/refresh-token.dto';
import { UserRepository } from '../user.repository';

@Injectable()
export class UsuarioRefreshUseCase {
    constructor(
        private readonly jwtService:
            JwtService,
        private readonly userRepository:
            UserRepository,
    ) { }

    async refresh(dto: RefreshTokenDto) {
        try {
            const payload = await this.jwtService.verifyAsync(dto.refreshToken, {
                secret:
                    process.env.JWT_REFRESH_SECRET,
            },
            );
            if (payload.finalidade !== 'refresh') {
                throw new UnauthorizedException(
                    'Refresh Token inválido.',
                );
            }
            const usuario = await this.userRepository.buscarPorId(payload.sub,);
            if (!usuario) {
                throw new UnauthorizedException(
                    'Usuário não encontrado.',
                );
            }
            const novoAccessToken = await this.jwtService.signAsync(
                {
                    sub: usuario.id,
                    email: usuario.email,
                },
                {
                    expiresIn: '15m',
                },
            );

            return {
                access_token:
                    novoAccessToken,
            };
        } catch {
            throw new UnauthorizedException(
                'Refresh Token expirado ou inválido.',
            );
        }
    }
}