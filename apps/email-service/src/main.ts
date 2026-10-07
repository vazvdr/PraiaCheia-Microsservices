import { NestFactory } from '@nestjs/core';
import { EmailServiceModule } from './email-service.module';

async function bootstrap() {
    const app = await NestFactory.create(EmailServiceModule);
    const port = process.env.PORT ?? 3002;
    await app.listen(port, '0.0.0.0');
}
bootstrap();