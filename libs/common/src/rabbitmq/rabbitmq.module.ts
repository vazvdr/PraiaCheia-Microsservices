import { Global, Module } from '@nestjs/common';
import { RabbitMQCenter } from './rabbitmq.service';

@Global()
@Module({
    providers: [RabbitMQCenter],
    exports: [RabbitMQCenter],
})
export class RabbitMQModule {}