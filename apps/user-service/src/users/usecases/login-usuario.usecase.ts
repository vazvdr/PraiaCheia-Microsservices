import { Injectable, UnauthorizedException } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { LoginUsuarioDto } from '../../dto/login-usuario.dto';
import { UserRepository } from '../user.repository';
import { UserSecurity } from '../user.security';

@Injectable()
export class LoginUsuarioUseCase {
  constructor(private readonly userRepository: UserRepository, private readonly userSecurity: UserSecurity, private readonly jwtService: JwtService) {}

  async login(dto: LoginUsuarioDto) {
    const usuario = await this.userRepository.buscarPorEmail(dto.email);

    if (!usuario) {
      throw new UnauthorizedException('Email ou senha inválidos');
    }

    const senhaValida = await this.userSecurity.verificar(usuario.passwordHash, dto.password);

    if (!senhaValida) {
      throw new UnauthorizedException('Email ou senha inválidos');
    }

    const accessToken = await this.jwtService.signAsync(
      { sub: usuario.id, email: usuario.email },
      { expiresIn: '2d' },
    );

    const refreshToken = await this.jwtService.signAsync(
      { sub: usuario.id, email: usuario.email, finalidade: 'refresh' },
      { secret: process.env.JWT_REFRESH_SECRET, expiresIn: '7d' },
    );

    return {
      access_token: accessToken,
      refresh_token: refreshToken,
      usuario: { id: usuario.id, nome: usuario.nome, email: usuario.email },
    };
  }
}
