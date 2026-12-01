import { Request } from 'express';

export interface CadastrarUsuarioRequest {
  nome: string;
  email: string;
  telefone: string;
  password: string;
}

export interface LoginUsuarioRequest {
  email: string;
  password: string;
}

export interface RefreshTokenRequest {
  refreshToken: string;
}

export interface EditarPerfilRequest {
  nome?: string;
  email?: string;
  passwordAtual: string;
  telefone?: string;
  novaPassword: string;
}

export interface DeletarContaRequest {
  passwordAtual: string;
}

export interface RecuperarSenhaRequest {
  email: string;
}

export interface RedefinirSenhaRequest {
  token: string;
  novaPassword: string;
}

export interface LocalizacaoRequest {
  latitude: number;
  longitude: number;
}

export interface JwtPayload {
  sub: string;
}

export interface AuthenticatedRequest extends Request {
  user: JwtPayload;
}