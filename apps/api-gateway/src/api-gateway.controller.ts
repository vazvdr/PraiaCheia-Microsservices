import { Controller, Post, Body, Get, Put, UseGuards, Req, Delete } from '@nestjs/common';
import { ApiGatewayService } from './api-gateway.service';
import { JwtAuthGuard } from './guards/jwt-auth.guard';

@Controller()
export class ApiGatewayController {

  constructor(private readonly service: ApiGatewayService) { }

  @Post('usuarios/cadastro')
  cadastrar(@Body() body: any) {
    return this.service.cadastrarUsuario(body);
  }

  @Post('usuarios/login')
  login(@Body() body: any) {
    return this.service.login(body);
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
}