import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';

import { EmailServiceController } from './email-service.controller';
import { EmailServiceService } from './email-service.service';
import { RabbitMQConsumerService } from './rabbitmq/rabbitmq-consumer.service';
import { EnviarRecuperacaoSenhaUseCase } from './usecases/enviar-recuperacao-senha.usecase';
import { EmailSender } from './email/email.sender';
import { EmailProvider } from './email/email.provider';

@Module({
  imports: [
    ConfigModule.forRoot({
      isGlobal: true,
    }),
  ],
  controllers: [EmailServiceController],
  providers: [EmailServiceService,
    RabbitMQConsumerService,
    EnviarRecuperacaoSenhaUseCase,
    EmailSender,
    EmailProvider
  ],
})

export class EmailServiceModule { }