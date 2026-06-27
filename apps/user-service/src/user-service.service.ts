import { Injectable } from '@nestjs/common';
import { CadastrarUsuarioDto } from './dto/cadastrar-usuario.dto';
import { LoginUsuarioDto } from './dto/login-usuario.dto';
import { EditarPerfilDto } from './dto/editar-perfil.dto';
import { DeletarContaDto } from './dto/deletar-conta.dto';
import { CadastrarUsuarioUseCase } from './users/usecases/cadastrar-usuario.usecase';
import { LoginUsuarioUseCase } from './users/usecases/login-usuario.usecase';
import { BuscarPerfilUseCase } from './users/usecases/buscar-perfil.usecase';
import { EditarUsuarioUseCase } from './users/usecases/editar-usuario.usecase';
import { DeletarUsuarioUseCase } from './users/usecases/deletar-usuario.usecase';
import { RedefinirSenhaDto } from './dto/redefinir-senha.dto';
import { RecuperarSenhaDto } from './dto/recuperar-senha.dto';
import { RecuperarSenhaUseCase } from './users/usecases/recuperar-senha.usecase';
import { RedefinirSenhaUseCase } from './users/usecases/redefinir-senha.usecase';
import { UsuarioRefreshUseCase } from './users/usecases/usuario-refresh.usecase';
import { RefreshTokenDto } from './dto/refresh-token.dto';

@Injectable()
export class UserServiceService {
  constructor(
    private readonly cadastrarUsuarioUseCase:
      CadastrarUsuarioUseCase,
    private readonly loginUsuarioUseCase:
      LoginUsuarioUseCase,
    private readonly buscarPerfilUseCase:
      BuscarPerfilUseCase,
    private readonly editarUsuarioUseCase:
      EditarUsuarioUseCase,
    private readonly deletarUsuarioUseCase:
      DeletarUsuarioUseCase,
    private readonly recuperarSenhaUseCase:
      RecuperarSenhaUseCase,
    private readonly redefinirSenhaUseCase:
      RedefinirSenhaUseCase,
    private readonly usuarioRefreshUseCase:
      UsuarioRefreshUseCase
  ) { }

  cadastrar(dto: CadastrarUsuarioDto) {
    return this.cadastrarUsuarioUseCase.cadastrar(dto);
  }
  login(dto: LoginUsuarioDto, ip: string) {
    return this.loginUsuarioUseCase.login(dto, ip)
  }
  refresh(dto: RefreshTokenDto) {
    return this.usuarioRefreshUseCase.refresh(dto);
  }
  buscarPerfil(userId: string) {
    return this.buscarPerfilUseCase.buscar(userId);
  }
  editarPerfil(id: string, dto: EditarPerfilDto) {
    return this.editarUsuarioUseCase.editar(id, dto);
  }
  deletarConta(id: string, dto: DeletarContaDto) {
    return this.deletarUsuarioUseCase.deletar(id, dto);
  }
  recuperarSenha(dto: RecuperarSenhaDto) {
    return this.recuperarSenhaUseCase.recuperar(dto);
  }
  redefinirSenha(token: string, dto: RedefinirSenhaDto) {
    return this.redefinirSenhaUseCase.redefinir(token, dto);
  }

}