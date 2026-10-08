import { Injectable } from '@nestjs/common';
import { HttpService } from '@nestjs/axios';
import { ConfigService } from '@nestjs/config';
import { firstValueFrom } from 'rxjs';
import { HttpException } from '@nestjs/common';

@Injectable()
export class ApiGatewayService {

  constructor(
    private readonly http: HttpService,
    private readonly config: ConfigService,
  ) { }

  private getHeaders() {
    return {
      headers: {
        'x-internal-key':
          this.config.get<string>(
            'INTERNAL_API_KEY',
          ),
      },
    };
  }

  async cadastrarUsuario(body: any) {
    try {
      const response = await firstValueFrom(
        this.http.post(
          `${this.config.get<string>('USER_SERVICE_URL')}/usuarios/cadastro`,
          body,
          this.getHeaders(),
        ),
      );
      return response.data;
    } catch (error: any) {
      console.error('[API-GATEWAY] Erro ao cadastrar usuário:', {
        message: error?.message,
        code: error?.code,
        status: error?.response?.status,
        data: error?.response?.data,
        url: `${this.config.get<string>('USER_SERVICE_URL')}/usuarios/cadastro`,
      });

      const status = error?.response?.status ?? 500;
      const data = error?.response?.data;

      throw new HttpException(
        data ?? {
          message: error?.message ?? 'Erro ao realizar cadastro.',
        },
        status,
      );
    }
  }

  async login(body: any) {
    try {
      const response = await firstValueFrom(
        this.http.post(
          `${this.config.get<string>('USER_SERVICE_URL')}/usuarios/login`,
          body, this.getHeaders()));
      return response.data;
    } catch (error: any) {
      const status = error?.response?.status ?? 500;
      const data = error?.response?.data;
      throw new HttpException(
        data ?? { message: error?.message ?? 'Erro ao realizar login.' }, status,
      );
    }
  }

  async refresh(body: any) {
    try {
      const response = await firstValueFrom(
        this.http.post(
          `${this.config.get<string>('USER_SERVICE_URL')}/usuarios/refresh`,
          body,
          this.getHeaders(),
        ),
      );

      return response.data;
    } catch (error: any) {
      const status =
        error?.response?.status ??
        500;

      const data =
        error?.response?.data;

      throw new HttpException(
        data ?? {
          message:
            error?.message ??
            'Erro ao renovar tokens.',
        },
        status,
      );
    }
  }

  async buscarPerfil(userId: string) {
    const response = await firstValueFrom(
      this.http.get(
        `${this.config.get<string>('USER_SERVICE_URL')}/usuarios/perfil`,
        {
          headers: {
            'x-internal-key':
              this.config.get<string>(
                'INTERNAL_API_KEY',
              ),

            'x-user-id': userId,
          },
        },
      ),
    );
    return response.data;
  }

  async editarPerfil(
    id: string,
    body: any,
  ) {
    const response = await firstValueFrom(
      this.http.put(
        `${this.config.get<string>('USER_SERVICE_URL')}/usuarios/editar`,
        body,
        {
          headers: {
            'x-internal-key':
              this.config.get<string>(
                'INTERNAL_API_KEY',
              ),

            'x-user-id': id,
          },
        },
      ),
    );
    return response.data;
  }
  async deletarConta(
    id: string,
    body: any,
  ) {
    const response = await firstValueFrom(
      this.http.delete(
        `${this.config.get<string>('USER_SERVICE_URL')}/usuarios/deletar`,
        {
          headers: {
            'x-internal-key':
              this.config.get<string>(
                'INTERNAL_API_KEY',
              ),

            'x-user-id': id,
          },
          data: body,
        },
      ),
    );
    return response.data;
  }
  async recuperarSenha(body: any) {
    const response = await firstValueFrom(
      this.http.post(
        `${this.config.get<string>('USER_SERVICE_URL')}/usuarios/recuperar-senha`,
        body,
        this.getHeaders(),
      ),
    );
    return response.data;
  }
  async redefinirSenha(
    token: string,
    body: any,
  ) {
    const response = await firstValueFrom(
      this.http.post(
        `${this.config.get<string>('USER_SERVICE_URL')}/usuarios/redefinir-senha`,
        body,
        {
          headers: {
            'x-internal-key':
              this.config.get<string>(
                'INTERNAL_API_KEY',
              ),

            authorization:
              `Bearer ${token}`,
          },
        },
      ),
    );
    return response.data;
  }

  async listarPraias() {
    const response = await firstValueFrom(
      this.http.get(
        `${this.config.get<string>('BEACH_SERVICE_URL')}/praias`,
        this.getHeaders(),
      ),
    );
    return response.data;
  }
  async atualizarLocalizacao(
    userId: string,
    body: any,
  ) {
    const locationServiceUrl =
      this.config.get<string>(
        'LOCATION_SERVICE_URL',
      );
    const response = await firstValueFrom(
      this.http.post(
        `${locationServiceUrl}/localizacao`,
        body,
        {
          headers: {
            'x-internal-key':
              this.config.get<string>(
                'INTERNAL_API_KEY',
              ),

            'x-user-id':
              userId,
          },
        },
      ),
    );
    return response.data;
  }
}