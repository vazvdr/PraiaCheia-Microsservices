import { Injectable } from '@nestjs/common';

@Injectable()
export class UserMapper {
  semSenha(usuario: any) {
    const {
      passwordHash,
      ...usuarioSemSenha
    } = usuario;
    return usuarioSemSenha;
  }
}