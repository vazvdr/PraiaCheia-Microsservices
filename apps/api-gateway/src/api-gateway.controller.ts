import { Body, Controller, Delete, Get, Headers, Post, Put, Req, UseGuards } from '@nestjs/common';
import type { Request } from 'express';
import { ApiGatewayService } from './api-gateway.service';
import { JwtAuthGuard } from './guards/jwt-auth.guard';
import { PraiasRateLimitGuard } from './guards/praias-rate-limit.guards';
import { LoginRateLimitGuard } from './guards/login-rate-limit.guard';
import type { AuthenticatedRequest, CadastrarUsuarioRequest, DeletarContaRequest, EditarPerfilRequest, LocalizacaoRequest, LoginUsuarioRequest, RecuperarSenhaRequest, RedefinirSenhaRequest, RefreshTokenRequest } from './types/api-gateway.types';

@Controller()
export class ApiGatewayController {
  constructor(private readonly service: ApiGatewayService) { }

  @Get('health')
  health() {
    return { status: 'UP', service: 'api-gateway', timestamp: new Date().toISOString() };
  }

  @Post('usuarios/cadastro')
  cadastrar(@Body() body: CadastrarUsuarioRequest) {
    return this.service.cadastrarUsuario(body);
  }

  @Post('usuarios/login')
  @UseGuards(LoginRateLimitGuard)
  login(@Req() req: Request, @Body() body: LoginUsuarioRequest) {
    const ip = req.ip ?? req.socket.remoteAddress ?? 'unknown';
    return this.service.login(body, ip);
  }

  @Post('usuarios/refresh')
  refresh(@Body() body: RefreshTokenRequest) {
    return this.service.refresh(body);
  }

  @Get('usuarios/perfil')
  @UseGuards(JwtAuthGuard)
  buscarPerfil(@Req() req: AuthenticatedRequest) {
    return this.service.buscarPerfil(req.user.sub);
  }

  @Put('usuarios/editar')
  @UseGuards(JwtAuthGuard)
  editarPerfil(@Req() req: AuthenticatedRequest, @Body() body: EditarPerfilRequest) {
    return this.service.editarPerfil(req.user.sub, body);
  }

  @Delete('usuarios/deletar')
  @UseGuards(JwtAuthGuard)
  deletarConta(@Req() req: AuthenticatedRequest, @Body() body: DeletarContaRequest) {
    return this.service.deletarConta(req.user.sub, body);
  }

  @Post('usuarios/recuperar-senha')
  recuperarSenha(@Body() body: RecuperarSenhaRequest) {
    return this.service.recuperarSenha(body);
  }

  @Post('usuarios/redefinir-senha')
  redefinirSenha(@Headers('authorization') authorization: string, @Body() body: RedefinirSenhaRequest) {
    const token = authorization.replace(/^Bearer\s+/i, '');
    return this.service.redefinirSenha(token, body);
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
    @Headers('x-location-source') origem: string,
  ) {
    return this.service.atualizarLocalizacao(
      req.user.sub,
      body,
      origem ?? 'unknown',
    );
  }
}
