import { CanActivate, ExecutionContext, Injectable, UnauthorizedException } from '@nestjs/common';

@Injectable()
export class InternalApiGuard
  implements CanActivate {

  canActivate(
    context: ExecutionContext,
  ): boolean {
    const request =
      context.switchToHttp()
        .getRequest();

    const key =
      request.headers['x-internal-key'];
    if (
      key !== process.env.INTERNAL_API_KEY
    ) {
      throw new UnauthorizedException(
        'Acesso não permitido'
      );
    }
    return true;
  }
}