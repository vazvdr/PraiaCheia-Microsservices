import {
    CanActivate,
    ExecutionContext,
    Injectable,
    HttpException,
    HttpStatus,
} from '@nestjs/common';
import {
    RedisService,
} from '../redis/redis.service';

@Injectable()
export class PraiasRateLimitGuard
    implements CanActivate {

    private readonly LIMITE =
        2;
    private readonly JANELA_SEGUNDOS =
        60;
    constructor(
        private readonly redis: RedisService,
    ) {}

    async canActivate(
        context: ExecutionContext,
    ): Promise<boolean> {
        const request =
            context
                .switchToHttp()
                .getRequest();
        const userId =
            request.user?.sub;
        if (!userId) {
            throw new HttpException(
                'Usuário não autenticado.',
                HttpStatus.UNAUTHORIZED,
            );
        }
        const chave =
            `rate-limit:praias:user:${userId}`;
        const total =
            await this.redis.incrementar(
                chave,
            );
        if (total === 1) {
            await this.redis.expirar(
                chave,
                this.JANELA_SEGUNDOS,
            );
        }
        if (total > this.LIMITE) {
            const ttl =
                await this.redis.ttl(
                    chave,
                );
            throw new HttpException(
                {
                    statusCode:
                        HttpStatus.TOO_MANY_REQUESTS,
                    message:
                        'Limite de requisições para /praias excedido.',
                    retryAfter:
                        ttl > 0
                            ? ttl
                            : this.JANELA_SEGUNDOS,
                },
                HttpStatus.TOO_MANY_REQUESTS,
            );
        }
        return true;
    }
}