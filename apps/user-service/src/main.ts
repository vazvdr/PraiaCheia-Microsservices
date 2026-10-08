import { NestFactory } from '@nestjs/core';
import { UserServiceModule } from './user-service.module';

async function bootstrap() {
  const app = await NestFactory.create(UserServiceModule);
  const port = process.env.PORT ?? 3001;

  console.log('[USER-SERVICE] PORT:', process.env.PORT);
  console.log('[USER-SERVICE] Listening on:', port);

  await app.listen(port, '0.0.0.0');
}

bootstrap();