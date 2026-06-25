import { Injectable } from '@nestjs/common';
import { PrismaService } from '../database/prisma.service';

@Injectable()
export class UserRepository {

  constructor(private readonly prisma: PrismaService) { }

  async buscarPorId(id: string) {
    return this.prisma.usuarios.findUnique({
      where: {
        id,
      },
    });
  }

  buscarPorEmail(email: string) {
    return this.prisma.usuarios.findUnique({
      where: {
        email,
      },
    });
  }

  buscarPorTelefone(telefone: string) {
    return this.prisma.usuarios.findUnique({
      where: {
        telefone,
      },
    });
  }

  async buscarPerfil(id: string) {
    return this.prisma.usuarios.findUnique({
      where: {
        id,
      },
      select: {
        id: true,
        nome: true,
        email: true,
        telefone: true,
        createdAt: true,
        updatedAt: true,
      },
    });
  }

  criar(data: any) {
    return this.prisma.usuarios.create({
      data,
    });
  }

  async atualizar(id: string, data: any) {
    return this.prisma.usuarios.update({
      where: {
        id,
      },
      data,
    });
  }

  async deletar(id: string) {
    return this.prisma.usuarios.delete({
      where: {
        id,
      },
    });
  }
}