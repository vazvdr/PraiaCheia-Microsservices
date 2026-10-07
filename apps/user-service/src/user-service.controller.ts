import { Body, Controller, Get, Headers, Post, Put, Delete, Req, UseGuards } from '@nestjs/common';
import { UserServiceService } from './user-service.service';
import { CadastrarUsuarioDto } from './dto/cadastrar-usuario.dto';
import { LoginUsuarioDto } from './dto/login-usuario.dto';
import { InternalApiGuard } from './guards/internal-api.guards';
import { EditarPerfilDto } from './dto/editar-perfil.dto';
import { RecuperarSenhaDto } from './dto/recuperar-senha.dto';
import { RedefinirSenhaDto } from './dto/redefinir-senha.dto';
import { RefreshTokenDto } from './dto/refresh-token.dto';

@Controller('usuarios')
export class UserServiceController {

  constructor(
    private readonly userServiceService: UserServiceService,
  ) { }

  @Post('cadastro')
  async cadastrar(@Body() dto: CadastrarUsuarioDto) {
    return this.userServiceService.cadastrar(dto);
  }

  @Post('login')
  login(@Body() dto: LoginUsuarioDto, @Req() req) {
    return this.userServiceService.login(dto, req.ip);
  }

  @Post('refresh')
  refresh(@Body() dto: RefreshTokenDto) {
    return this.userServiceService.refresh(dto);
  }

  @Get('perfil')
  @UseGuards(InternalApiGuard)
  buscarPerfil(@Headers('x-user-id') userId: string) {
    return this.userServiceService.buscarPerfil(userId);
  }

  @Put('editar')
  editarPerfil(@Headers('x-user-id') userId: string, @Body() dto: EditarPerfilDto) {
    return this.userServiceService.editarPerfil(
      String(userId),
      dto,
    );
  }

  @Delete('/deletar')
  async deletarConta(@Headers('x-user-id') userId: string, @Body() body: any) {
    return this.userServiceService.deletarConta(userId, body);
  }

  @Post('recuperar-senha')
  recuperarSenha(@Body() dto: RecuperarSenhaDto) {
    return this.userServiceService.recuperarSenha(dto);
  }

  @Post('redefinir-senha')
  redefinirSenha(@Body() dto: RedefinirSenhaDto) {
    return this.userServiceService.redefinirSenha(
      dto.token,
      dto,
    );
  }

  @Get('health')
  health() {
    return { status: 'UP', service: 'user-service', timestamp: new Date().toISOString() };
  }
}
