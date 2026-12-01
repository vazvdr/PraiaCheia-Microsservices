import {
  Body,
  Controller,
  Delete,
  Get,
  Headers,
  HttpException,
  Post,
  Put,
  Req,
  UseGuards,
} from '@nestjs/common';
import { isAxiosError } from 'axios';
import { ApiGatewayService } from './api-gateway.service';
import { JwtAuthGuard } from './guards/jwt-auth.guard';
import { PraiasRateLimitGuard } from './guards/praias-rate-limit.guards';
import type {
  AuthenticatedRequest,
  CadastrarUsuarioRequest,
  DeletarContaRequest,
  EditarPerfilRequest,
  LocalizacaoRequest,
  LoginUsuarioRequest,
  RecuperarSenhaRequest,
  RedefinirSenhaRequest,
  RefreshTokenRequest,
} from './types/api-gateway.types';

@Controller()
export class ApiGatewayController {
  constructor(
    private readonly service: ApiGatewayService,
  ) { }

  @Get('health')
  health() {
    return {
      status: 'UP',
      service: 'api-gateway',
      timestamp: new Date().toISOString(),
    };
  }

  @Post('usuarios/cadastro')
  cadastrar(
    @Body() body: CadastrarUsuarioRequest,
  ) {
    return this.service.cadastrarUsuario(body);
  }

  @Post('usuarios/login')
  login(
    @Body() body: LoginUsuarioRequest,
  ) {
    return this.service.login(body);
  }

  @Post('usuarios/refresh')
  refresh(
    @Body() body: RefreshTokenRequest,
  ) {
    return this.service.refresh(body);
  }

  @Get('usuarios/perfil')
  @UseGuards(JwtAuthGuard)
  buscarPerfil(
    @Req() req: AuthenticatedRequest,
  ) {
    return this.service.buscarPerfil(
      req.user.sub,
    );
  }

  @Put('usuarios/editar')
  @UseGuards(JwtAuthGuard)
  editarPerfil(
    @Req() req: AuthenticatedRequest,
    @Body() body: EditarPerfilRequest,
  ) {
    return this.service.editarPerfil(
      req.user.sub,
      body,
    );
  }

  @Delete('usuarios/deletar')
  @UseGuards(JwtAuthGuard)
  deletarConta(
    @Req() req: AuthenticatedRequest,
    @Body() body: DeletarContaRequest,
  ) {
    return this.service.deletarConta(
      req.user.sub,
      body,
    );
  }

  @Post('usuarios/recuperar-senha')
  recuperarSenha(
    @Body() body: RecuperarSenhaRequest,
  ) {
    return this.service.recuperarSenha(body);
  }

  @Post('usuarios/redefinir-senha')
  async redefinirSenha(
    @Headers('authorization') authorization: string,
    @Body() body: RedefinirSenhaRequest,
  ) {
    const token = authorization.replace(
      'Bearer ',
      '',
    );

    try {
      return await this.service.redefinirSenha(
        token,
        body,
      );
    } catch (error: unknown) {
      const status =
        error instanceof HttpException
          ? error.getStatus()
          : isAxiosError(error)
            ? error.response?.status ?? 500
            : 500;

      const responseData =
        isAxiosError(error)
          ? error.response?.data
          : error instanceof HttpException
            ? error.getResponse()
            : undefined;

      const data =
        typeof responseData === 'object' &&
          responseData !== null
          ? responseData as Record<string, unknown>
          : undefined;

      const message =
        data?.message ??
        (error instanceof Error
          ? error.message
          : 'Não foi possível redefinir a senha.');

      throw new HttpException(
        {
          statusCode: status,
          message,
        },
        status,
      );
    }
  }

  @Get('praias')
  @UseGuards(JwtAuthGuard, PraiasRateLimitGuard)
  listarPraias() {
    return this.service.listarPraias();
  }

  @Post('localizacao')
  @UseGuards(JwtAuthGuard)
  atualizarLocalizacao(
    @Req() req: AuthenticatedRequest,
    @Body() body: LocalizacaoRequest,
  ) {
    return this.service.atualizarLocalizacao(
      req.user.sub,
      body,
    );
  }
}