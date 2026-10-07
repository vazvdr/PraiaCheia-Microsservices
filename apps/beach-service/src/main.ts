import { NestFactory } from '@nestjs/core';
import { BeachServiceModule } from './beach-service.module';

async function bootstrap() {
    const app = await NestFactory.create(BeachServiceModule);
    const port = process.env.PORT ?? 3003;
    await app.listen(port, '0.0.0.0');
}
bootstrap();