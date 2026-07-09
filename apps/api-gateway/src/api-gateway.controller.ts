import { Controller, Post, Body, Get, Put, UseGuards, Req, Delete, Headers } from '@nestjs/common';
import { ApiGatewayService } from './api-gateway.service';
import { JwtAuthGuard } from './guards/jwt-auth.guard';

@Controller()
export class ApiGatewayController {

  constructor(private readonly service: ApiGatewayService) { }

  @Get('health')
  health() {
    return { status: 'UP', service: 'api-gateway', timestamp: new Date().toISOString() };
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
    return this.service.buscarPerfil(req.user.sub,);
  }
  @Put('usuarios/editar')
  @UseGuards(JwtAuthGuard)
  editarPerfil(@Req() req, @Body() body: any) {
    return this.service.editarPerfil(req.user.sub, body);
  }
  @Delete('usuarios/deletar')
  @UseGuards(JwtAuthGuard)
  deletarConta(@Req() req, @Body() body: any) {
    return this.service.deletarConta(req.user.sub, body);
  }
  @Post('usuarios/recuperar-senha')
  recuperarSenha(@Body() body: any) {
    return this.service.recuperarSenha(body);
  }
  @Post('usuarios/redefinir-senha')
  redefinirSenha(@Headers('authorization') authorization: string, @Body() body: any,) {
    const token = authorization.replace('Bearer ', '');
    return this.service.redefinirSenha(token, body);
  }
  @Get('praias')
  listarPraias() {
    return this.service.listarPraias();
  }
}