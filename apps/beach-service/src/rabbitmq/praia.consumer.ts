import { Injectable, OnModuleInit, Logger } from '@nestjs/common';
import { RabbitMQService } from '@app/common';
import { UsuarioEntrouPraiaUseCase } from '../usecases/usuario-entrou-praia.usecase';
import { UsuarioSaiuPraiaUseCase } from '../usecases/usuario-saiu-praia.usecase';

@Injectable()
export class PraiaConsumer implements OnModuleInit {

    private readonly logger = new Logger(PraiaConsumer.name);

    constructor(
        private readonly rabbitMQ: RabbitMQService,
        private readonly usuarioEntrouPraia: UsuarioEntrouPraiaUseCase,
        private readonly usuarioSaiuPraia: UsuarioSaiuPraiaUseCase,
    ) { }

    async onModuleInit(): Promise<void> {
        const channel = this.rabbitMQ.getChannel();
        const queue = 'beach-service';
        const exchange = 'praia-cheia.events';
        await channel.assertExchange(exchange, 'topic', { durable: true });
        await channel.assertQueue(queue, { durable: true });
        await channel.bindQueue(queue, exchange, 'usuario.entrou.praia');
        await channel.bindQueue(queue, exchange, 'usuario.saiu.praia');
        await channel.consume(queue, async message => {
            if (!message) return;
            const routingKey = message.fields.routingKey;
            try {
                const payload = JSON.parse(message.content.toString());
                if (routingKey === 'usuario.entrou.praia') {
                    await this.usuarioEntrouPraia.executar(payload);
                } else if (routingKey === 'usuario.saiu.praia') {
                    await this.usuarioSaiuPraia.executar(payload);
                } else {
                    channel.nack(message, false, false);
                    return;
                }
                channel.ack(message);
            } catch (error) {
                this.logger.error(
                    `Erro ao processar evento | routingKey: ${routingKey}`,
                    error instanceof Error ? error.stack : String(error),
                );
                channel.nack(message, false, false);
            }
        });
    }
}
