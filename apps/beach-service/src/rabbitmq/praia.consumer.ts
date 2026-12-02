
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
        this.logger.log('Inicializando consumer de eventos de praias...');

        const channel = this.rabbitMQ.getChannel();
        const queue = 'beach-service';
        const exchange = 'praia-cheia.events';

        await channel.assertExchange(exchange, 'topic', { durable: true });
        await channel.assertQueue(queue, { durable: true });

        await channel.bindQueue(queue, exchange, 'usuario.entrou.praia');
        await channel.bindQueue(queue, exchange, 'usuario.saiu.praia');

        this.logger.log(
            `Consumer conectado | fila: ${queue} | exchange: ${exchange}`,
        );

        const consumer = await channel.consume(queue, async message => {
            if (!message) {
                this.logger.warn('RabbitMQ entregou uma mensagem nula.');
                return;
            }

            const routingKey = message.fields.routingKey;

            try {
                const payload = JSON.parse(message.content.toString());

                this.logger.log(
                    `Evento recebido | routingKey: ${routingKey} | usuarioId: ${payload.usuarioId} | praia: ${payload.praia}`,
                );

                if (routingKey === 'usuario.entrou.praia') {
                    this.logger.log(
                        `🏖️ Usuário ${payload.usuarioId} entrou na praia: ${payload.praia}`,
                    );

                    await this.usuarioEntrouPraia.executar(payload);

                    this.logger.log(
                        `Entrada processada com sucesso | usuarioId: ${payload.usuarioId} | praia: ${payload.praia}`,
                    );

                } else if (routingKey === 'usuario.saiu.praia') {
                    this.logger.log(
                        `🚶 Usuário ${payload.usuarioId} saiu da praia: ${payload.praia}`,
                    );

                    await this.usuarioSaiuPraia.executar(payload);

                    this.logger.log(
                        `Saída processada com sucesso | usuarioId: ${payload.usuarioId} | praia: ${payload.praia}`,
                    );

                } else {
                    this.logger.warn(`Routing key não reconhecida: ${routingKey}`);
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

        this.logger.log(
            `Consumer ativo | consumerTag: ${consumer.consumerTag}`,
        );
    }
}
