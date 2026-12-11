import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { RabbitMQModule } from '@app/common';
import { EmailServiceController } from './email-service.controller';
import { EmailServiceService } from './email-service.service';
import { EmailProvider } from './email/email.provider';
import { EmailSender } from './email/email.sender';
import { RabbitMQEmailService } from './rabbitmq/email.consumer';
import { EnviarRecuperacaoSenhaUseCase } from './usecases/enviar-recuperacao-senha.usecase';

@Module({
    imports: [
        ConfigModule.forRoot({ isGlobal: true, envFilePath: 'apps/email-service/.env' }),
        RabbitMQModule,
    ],
    controllers: [EmailServiceController],
    providers: [EmailServiceService, RabbitMQEmailService, EnviarRecuperacaoSenhaUseCase, EmailSender, EmailProvider],
})
export class EmailServiceModule { }