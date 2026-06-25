import { NestFactory } from '@nestjs/core';
import { UserServiceModule } from './user-service.module';

async function bootstrap() {
  const app = await NestFactory.create(
    UserServiceModule,
  );
  await app.listen(3001, '127.0.0.1');
}
bootstrap();