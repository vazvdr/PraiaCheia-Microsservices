import { HttpException, Injectable } from '@nestjs/common';
import { HttpService } from '@nestjs/axios';
import { ConfigService } from '@nestjs/config';
import { isAxiosError } from 'axios';
import { firstValueFrom } from 'rxjs';
import type {
  CadastrarUsuarioRequest,
  LoginUsuarioRequest,
  RefreshTokenRequest,
  EditarPerfilRequest,
  DeletarContaRequest,
  RecuperarSenhaRequest,
  RedefinirSenhaRequest,
  LocalizacaoRequest,
} from './types/api-gateway.types';

@Injectable()
export class ApiGatewayService {
  constructor(
    private readonly http: HttpService,
    private readonly config: ConfigService,
  ) {}

  private getHeaders() {
    return {
      headers: {
        'x-internal-key': this.config.get<string>('INTERNAL_API_KEY'),
      },
    };
  }

  private tratarErro(error: unknown, mensagemFallback: string): never {
    if (error instanceof HttpException) {
      throw error;
    }

    if (isAxiosError<unknown>(error)) {
      const status = error.response?.status;
      const responseData = error.response?.data;

      if (
        status &&
        status >= 400 &&
        status <= 599 &&
        (typeof responseData === 'object' && responseData !== null ||
          typeof responseData === 'string')
      ) {
        throw new HttpException(responseData, status);
      }

      if (status && status >= 400 && status <= 599) {
        throw new HttpException(
          { message: mensagemFallback },
          status,
        );
      }
    }

    throw new HttpException(
      { message: mensagemFallback },
      502,
    );
  }

  async cadastrarUsuario(body: CadastrarUsuarioRequest) {
    try {
      const response = await firstValueFrom(
        this.http.post(
          `${this.config.get<string>('USER_SERVICE_URL')}/usuarios/cadastro`,
          body,
          this.getHeaders(),
        ),
      );

      return response.data;
    } catch (error: unknown) {
      this.tratarErro(error, 'Erro ao realizar cadastro.');
    }
  }

  async login(body: LoginUsuarioRequest) {
    try {
      const response = await firstValueFrom(
        this.http.post(
          `${this.config.get<string>('USER_SERVICE_URL')}/usuarios/login`,
          body,
          this.getHeaders(),
        ),
      );

      return response.data;
    } catch (error: unknown) {
      this.tratarErro(error, 'Erro ao realizar login.');
    }
  }

  async refresh(body: RefreshTokenRequest) {
    try {
      const response = await firstValueFrom(
        this.http.post(
          `${this.config.get<string>('USER_SERVICE_URL')}/usuarios/refresh`,
          body,
          this.getHeaders(),
        ),
      );

      return response.data;
    } catch (error: unknown) {
      this.tratarErro(error, 'Erro ao renovar tokens.');
    }
  }

  async buscarPerfil(userId: string) {
    try {
      const response = await firstValueFrom(
        this.http.get(
          `${this.config.get<string>('USER_SERVICE_URL')}/usuarios/perfil`,
          {
            headers: {
              'x-internal-key': this.config.get<string>('INTERNAL_API_KEY'),
              'x-user-id': userId,
            },
          },
        ),
      );

      return response.data;
    } catch (error: unknown) {
      this.tratarErro(error, 'Erro ao buscar perfil do usuário.');
    }
  }

  async editarPerfil(id: string, body: EditarPerfilRequest) {
    try {
      const response = await firstValueFrom(
        this.http.put(
          `${this.config.get<string>('USER_SERVICE_URL')}/usuarios/editar`,
          body,
          {
            headers: {
              'x-internal-key': this.config.get<string>('INTERNAL_API_KEY'),
              'x-user-id': id,
            },
          },
        ),
      );

      return response.data;
    } catch (error: unknown) {
      this.tratarErro(error, 'Erro ao editar perfil.');
    }
  }

  async deletarConta(id: string, body: DeletarContaRequest) {
    try {
      const response = await firstValueFrom(
        this.http.delete(
          `${this.config.get<string>('USER_SERVICE_URL')}/usuarios/deletar`,
          {
            headers: {
              'x-internal-key': this.config.get<string>('INTERNAL_API_KEY'),
              'x-user-id': id,
            },
            data: body,
          },
        ),
      );

      return response.data;
    } catch (error: unknown) {
      this.tratarErro(error, 'Erro ao deletar conta.');
    }
  }

  async recuperarSenha(body: RecuperarSenhaRequest) {
    try {
      const response = await firstValueFrom(
        this.http.post(
          `${this.config.get<string>('USER_SERVICE_URL')}/usuarios/recuperar-senha`,
          body,
          this.getHeaders(),
        ),
      );

      return response.data;
    } catch (error: unknown) {
      this.tratarErro(error, 'Erro ao solicitar recuperação de senha.');
    }
  }

  async redefinirSenha(token: string, body: RedefinirSenhaRequest) {
    try {
      const response = await firstValueFrom(
        this.http.post(
          `${this.config.get<string>('USER_SERVICE_URL')}/usuarios/redefinir-senha`,
          body,
          {
            headers: {
              'x-internal-key': this.config.get<string>('INTERNAL_API_KEY'),
              authorization: `Bearer ${token}`,
            },
          },
        ),
      );

      return response.data;
    } catch (error: unknown) {
      this.tratarErro(error, 'Erro ao redefinir senha.');
    }
  }

  async listarPraias() {
    try {
      const response = await firstValueFrom(
        this.http.get(
          `${this.config.get<string>('BEACH_SERVICE_URL')}/praias`,
          this.getHeaders(),
        ),
      );

      return response.data;
    } catch (error: unknown) {
      this.tratarErro(error, 'Erro ao listar praias.');
    }
  }

  async atualizarLocalizacao(
    userId: string,
    body: LocalizacaoRequest,
  ) {
    try {
      const response = await firstValueFrom(
        this.http.post(
          `${this.config.get<string>('LOCATION_SERVICE_URL')}/localizacao`,
          body,
          {
            headers: {
              'x-internal-key': this.config.get<string>('INTERNAL_API_KEY'),
              'x-user-id': userId,
            },
          },
        ),
      );

      return response.data;
    } catch (error: unknown) {
      this.tratarErro(error, 'Erro ao atualizar localização.');
    }
  }
}
