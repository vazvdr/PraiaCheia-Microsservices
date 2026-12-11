import { Injectable, OnModuleInit, Logger } from '@nestjs/common';
import { RabbitMQCenter } from '@app/common';
import { UsuarioEntrouPraiaUseCase } from '../usecases/usuario-entrou-praia.usecase';
import { UsuarioSaiuPraiaUseCase } from '../usecases/usuario-saiu-praia.usecase';

@Injectable()
export class PraiaConsumer implements OnModuleInit {
    private readonly logger = new Logger(PraiaConsumer.name);

    constructor(
        private readonly rabbitMQ: RabbitMQCenter,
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
        await this.rabbitMQ.configurarRetry(queue);
        await channel.prefetch(1);
        await channel.consume(queue, async message => {
            if (!message) return;
            const routingKey = message.fields.routingKey;
            const messageId = message.properties.messageId;
            try {
                if (!messageId) throw new Error('Mensagem recebida sem messageId');
                const payload = JSON.parse(message.content.toString());
                let processado: boolean;
                if (routingKey === 'usuario.entrou.praia') {
                    processado = await this.usuarioEntrouPraia.executar(payload, messageId);
                } else if (routingKey === 'usuario.saiu.praia') {
                    processado = await this.usuarioSaiuPraia.executar(payload, messageId);
                } else {
                    throw new Error(`Routing key não reconhecida: ${routingKey}`);
                }
                channel.ack(message);
                if (processado) {
                    this.logger.log(`Evento processado | fila: ${queue} | routingKey: ${routingKey} | messageId: ${messageId}`);
                } else {
                    this.logger.warn(`Evento duplicado ignorado | fila: ${queue} | routingKey: ${routingKey} | messageId: ${messageId}`);
                }
            } catch (error) {
                this.logger.error(`Falha ao processar evento | fila: ${queue} | routingKey: ${routingKey} | messageId: ${messageId ?? 'sem-id'}`, error instanceof Error ? error.stack : String(error));
                try {
                    await this.rabbitMQ.encaminharFalha(queue, message);
                    channel.ack(message);
                } catch (retryError) {
                    this.logger.error(`Falha ao encaminhar mensagem para retry/DLQ | messageId: ${messageId ?? 'sem-id'}`, retryError instanceof Error ? retryError.stack : String(retryError));
                    channel.nack(message, false, true);
                }
            }
        });
        this.logger.log(`Consumer iniciado | fila: ${queue} | routingKeys: usuario.entrou.praia, usuario.saiu.praia`);
    }
}
