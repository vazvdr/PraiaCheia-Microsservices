import { Body, Controller, Delete, Get, Headers, HttpException, Post, Put, Req, UseGuards } from '@nestjs/common';
import { ApiGatewayService } from './api-gateway.service';
import { JwtAuthGuard } from './guards/jwt-auth.guard';
import { PraiasRateLimitGuard } from './guards/praias-rate-limit.guards';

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
  cadastrar(@Body() body: any) {
    return this.service.cadastrarUsuario(body);
  }
  @Post('usuarios/login')
  login(@Body() body: any) {
    return this.service.login(body);
  }
  @Post('usuarios/refresh')
  refresh(@Body() body: any) {
    return this.service.refresh(body);
  }
  @Get('usuarios/perfil')
  @UseGuards(JwtAuthGuard)
  buscarPerfil(@Req() req) {
    return this.service.buscarPerfil(req.user.sub);
  }
  @Put('usuarios/editar')
  @UseGuards(JwtAuthGuard)
  editarPerfil(
    @Req() req,
    @Body() body: any,
  ) {
    return this.service.editarPerfil(
      req.user.sub,
      body,
    );
  }
  @Delete('usuarios/deletar')
  @UseGuards(JwtAuthGuard)
  deletarConta(
    @Req() req,
    @Body() body: any,
  ) {
    return this.service.deletarConta(
      req.user.sub,
      body,
    );
  }
  @Post('usuarios/recuperar-senha')
  recuperarSenha(@Body() body: any) {
    return this.service.recuperarSenha(body);
  }
  @Post('usuarios/redefinir-senha')
  async redefinirSenha(
    @Headers('authorization') authorization: string,
    @Body() body: any,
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
    } catch (error: any) {
      const status =
        error?.response?.status ??
        error?.status ??
        500;

      const message =
        error?.response?.data?.message ??
        error?.response?.message ??
        error?.message ??
        'Não foi possível redefinir a senha.';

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
    @Req() req,
    @Body() body: any,
  ) {
    return this.service.atualizarLocalizacao(
      req.user.sub,
      body,
    );
  }
}