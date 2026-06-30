import { Injectable } from '@nestjs/common';
import { HttpService } from '@nestjs/axios';
import { firstValueFrom } from 'rxjs';


@Injectable()
export class ApiGatewayService {

  constructor(private readonly http: HttpService) { }
  private getHeaders() {
    return {
      headers: {
        'x-internal-key':
          process.env.INTERNAL_API_KEY,
      },
    };
  }

  async cadastrarUsuario(body: any) {
    const response = await firstValueFrom(
      this.http.post(
        `${process.env.USER_SERVICE_URL}/usuarios/cadastro`,
        body,
        this.getHeaders(),
      ),
    );
    return response.data;
  }

  async login(body: any) {
    const response = await firstValueFrom(
      this.http.post(
        `${process.env.USER_SERVICE_URL}/usuarios/login`,
        body,
        this.getHeaders(),
      ),
    );
    return response.data;
  }

  async refresh(body: any) {
    const response = await firstValueFrom(
      this.http.post(
        `${process.env.USER_SERVICE_URL}/usuarios/refresh`,
        body,
        this.getHeaders(),
      ),
    );

    return response.data;
  }

  async buscarPerfil(userId: string) {
    const response = await firstValueFrom(
      this.http.get(
        `${process.env.USER_SERVICE_URL}/usuarios/perfil`,
        {
          headers: {
            'x-internal-key':
              process.env.INTERNAL_API_KEY,
            'x-user-id':
              userId,
          },
        },
      ),
    );
    return response.data;
  }

  async editarPerfil(id: string, body: any) {
    const response = await firstValueFrom(
      this.http.put(
        `${process.env.USER_SERVICE_URL}/usuarios/editar`,
        body,
        {
          headers: {
            'x-internal-key':
              process.env.INTERNAL_API_KEY,
            'x-user-id':
              id,
          },
        },
      ),
    );
    return response.data;
  }

  async deletarConta(id: string, body: any) {
    const response = await firstValueFrom(
      this.http.delete(
        `${process.env.USER_SERVICE_URL}/usuarios/deletar`,
        {
          headers: {
            'x-internal-key':
              process.env.INTERNAL_API_KEY,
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
        `${process.env.USER_SERVICE_URL}/usuarios/recuperar-senha`,
        body,
        this.getHeaders(),
      ),
    );
    return response.data;
  }

  async redefinirSenha(token: string, body: any) {
    const response = await firstValueFrom(
      this.http.post(
        `${process.env.USER_SERVICE_URL}/usuarios/redefinir-senha`,
        body,
        {
          headers: {
            'x-internal-key':
              process.env.INTERNAL_API_KEY,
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
        `${process.env.BEACH_SERVICE_URL}/praias`,
        this.getHeaders(),
      ),
    );
    return response.data;
  }
}