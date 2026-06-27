import { Module } from '@nestjs/common';
import { JwtModule } from '@nestjs/jwt';
import { ConfigModule, ConfigService } from '@nestjs/config';

import { UserServiceController } from './user-service.controller';
import { UserServiceService } from './user-service.service';
import { PrismaModule } from './database/prisma.module';
import { CadastrarUsuarioUseCase } from './users/usecases/cadastrar-usuario.usecase';
import { UserRepository } from './users/user.repository';
import { UserSecurity } from './users/user.security';
import { UserMapper } from './users/user.mapper';
import { LoginUsuarioUseCase } from './users/usecases/login-usuario.usecase';
import { EditarUsuarioUseCase } from './users/usecases/editar-usuario.usecase';
import { BuscarPerfilUseCase } from './users/usecases/buscar-perfil.usecase';
import { DeletarUsuarioUseCase } from './users/usecases/deletar-usuario.usecase';
import { RecuperarSenhaUseCase } from './users/usecases/recuperar-senha.usecase';
import { RedefinirSenhaUseCase } from './users/usecases/redefinir-senha.usecase';
import { RabbitMQModule } from './rabbitmq/rabbitmq.module';
import { UsuarioRefreshUseCase } from './users/usecases/usuario-refresh.usecase';

@Module({
  imports: [
    ConfigModule,
    PrismaModule,
    RabbitMQModule,
    JwtModule.registerAsync({
      imports: [ConfigModule],
      inject: [ConfigService],
      useFactory: (config: ConfigService) => ({
        secret:
          config.get<string>('JWT_SECRET'),
        signOptions: {
          expiresIn: '15m',
        },
      }),
    }),
  ],
  controllers: [UserServiceController],
  providers: [
    UserServiceService,
    CadastrarUsuarioUseCase,
    LoginUsuarioUseCase,
    UsuarioRefreshUseCase,
    BuscarPerfilUseCase,
    EditarUsuarioUseCase,
    DeletarUsuarioUseCase,
    RecuperarSenhaUseCase,
    RedefinirSenhaUseCase,
    UserRepository,
    UserSecurity,
    UserMapper],
})

export class UserServiceModule { }