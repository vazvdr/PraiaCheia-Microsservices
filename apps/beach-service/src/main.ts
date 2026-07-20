import { NestFactory } from '@nestjs/core';
import { BeachServiceModule } from './beach-service.module';

async function bootstrap() {
  const app = await NestFactory.create(BeachServiceModule);
  await app.listen(process.env.PORT ?? 3003);
}
bootstrap();
