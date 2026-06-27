import { Injectable } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { RecuperarSenhaDto } from '../../dto/recuperar-senha.dto';
import { UserRepository } from '../user.repository';
import { RabbitMQService } from '../../rabbitmq/rabbitmq.service';

@Injectable()
export class RecuperarSenhaUseCase {
  constructor(
    private readonly userRepository: UserRepository,
    private readonly jwtService: JwtService,
    private readonly rabbitMQ: RabbitMQService,
  ) { }

  async recuperar( dto: RecuperarSenhaDto) {
    const usuario = await this.userRepository.buscarPorEmail(
        dto.email,
      );
    if (!usuario) {
      return {
        mensagem:
          'Se o e-mail existir, um link de recuperação será enviado.',
      };
    }
    const token = await this.jwtService.signAsync(
        {
          sub:
            usuario.id,
          email:
            usuario.email,
          finalidade:
            'recuperar-senha',
        },
        {
          expiresIn:
            '5m',
        },
      );
    await this.rabbitMQ.publish(
      'usuario.recuperar-senha',
      {
        email:
          usuario.email,
        token,
        expiraEm:
          '5 minutos',
      },
    );
    return {
      mensagem: 'Se o e-mail existir, um link de recuperação será enviado.',
    };
  }
}