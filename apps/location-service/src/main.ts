import { NestFactory } from '@nestjs/core';
import { LocationServiceModule } from './location-service.module';

async function bootstrap() {
    const app = await NestFactory.create(LocationServiceModule);
    const port = process.env.PORT ?? 3004;
    await app.listen(port, '0.0.0.0');
}
bootstrap();