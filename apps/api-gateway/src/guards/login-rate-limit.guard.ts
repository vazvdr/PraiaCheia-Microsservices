
import { CanActivate, ExecutionContext, Injectable, HttpException, HttpStatus } from '@nestjs/common';
import type { Request } from 'express';
import { RedisService } from '../redis/redis.service';
import { gerarChavesLogin, LOGIN_BLOCK_SECONDS } from './login-rate-limit.utils';

type LoginRequest = Request & { body: { email?: unknown } };

@Injectable()
export class LoginRateLimitGuard implements CanActivate {
  constructor(private readonly redis: RedisService) {}

  async canActivate(context: ExecutionContext): Promise<boolean> {
    const request = context.switchToHttp().getRequest<LoginRequest>();
    const ip = request.ip ?? request.socket.remoteAddress ?? 'unknown';
    const email = typeof request.body?.email === 'string' ? request.body.email : '';
    const chaves = gerarChavesLogin(ip, email);
    const bloqueado = await this.redis.obter(chaves.bloqueio);

    if (!bloqueado) return true;

    const ttl = await this.redis.ttl(chaves.bloqueio);

    throw new HttpException({
      statusCode: HttpStatus.TOO_MANY_REQUESTS,
      message: 'Muitas tentativas de login. Tente novamente mais tarde.',
      retryAfter: ttl > 0 ? ttl : LOGIN_BLOCK_SECONDS,
    }, HttpStatus.TOO_MANY_REQUESTS);
  }
}
