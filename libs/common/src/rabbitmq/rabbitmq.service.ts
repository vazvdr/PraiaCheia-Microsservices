import { Injectable, Logger, OnModuleDestroy, OnModuleInit } from '@nestjs/common';
import { randomUUID } from 'crypto';
import { connect, type Channel, type ChannelModel, type ConfirmChannel, type Message, type Options } from 'amqplib';

@Injectable()
export class RabbitMQCenter implements OnModuleInit, OnModuleDestroy {
    private readonly logger = new Logger(RabbitMQCenter.name);
    private readonly exchange = 'praia-cheia.events';
    private readonly retryDelays = [5000, 30000, 120000];
    private connection!: ChannelModel;
    private publisherChannel!: ConfirmChannel;
    private consumerChannel!: Channel;

    async onModuleInit(): Promise<void> {
        const url = process.env.RABBITMQ_URL ?? 'amqp://localhost:5672';
        try {
            this.connection = await connect(url);
            this.connection.on('error', error => this.logger.error(`Erro na conexão RabbitMQ: ${error.message}`));
            this.connection.on('close', () => this.logger.warn('Conexão RabbitMQ encerrada'));
            this.publisherChannel = await this.connection.createConfirmChannel();
            this.consumerChannel = await this.connection.createChannel();
            await this.publisherChannel.assertExchange(this.exchange, 'topic', { durable: true });
            await this.consumerChannel.assertExchange(this.exchange, 'topic', { durable: true });
            this.logger.log('Conexão RabbitMQ estabelecida');
        } catch (error) {
            this.logger.error('Falha ao inicializar RabbitMQ', error instanceof Error ? error.stack : String(error));
            throw error;
        }
    }

    getChannel(): Channel {
        return this.consumerChannel;
    }

    async publish(routingKey: string, payload: unknown): Promise<void> {
        if (!this.publisherChannel) throw new Error('Canal de publicação RabbitMQ não inicializado');
        const messageId = randomUUID();
        const content = Buffer.from(JSON.stringify(payload));
        await new Promise<void>((resolve, reject) => {
            this.publisherChannel.publish(
                this.exchange,
                routingKey,
                content,
                { persistent: true, contentType: 'application/json', timestamp: Date.now(), type: routingKey, messageId },
                error => error ? reject(error) : resolve(),
            );
        });
        this.logger.log(`Mensagem publicada | routingKey: ${routingKey} | messageId: ${messageId}`);
    }

    async configurarRetry(queue: string): Promise<void> {
        await this.consumerChannel.assertQueue(`${queue}.dlq`, { durable: true });
        for (const delay of this.retryDelays) {
            await this.consumerChannel.assertQueue(`${queue}.retry.${delay}`, {
                durable: true,
                arguments: {
                    'x-message-ttl': delay,
                    'x-dead-letter-exchange': this.exchange,
                },
            });
        }
    }

    async encaminharFalha(queue: string, message: Message): Promise<void> {
        const headers = message.properties.headers ?? {};
        const messageId = message.properties.messageId ?? randomUUID();
        const tentativaAtual = Number(headers['x-retry-count'] ?? 0);
        const deveIrParaDlq = tentativaAtual >= this.retryDelays.length;
        const delay = this.retryDelays[tentativaAtual];
        const destino = deveIrParaDlq ? `${queue}.dlq` : `${queue}.retry.${delay}`;

        const propriedades: Options.Publish = {
            persistent: true,
            contentType: message.properties.contentType ?? 'application/json',
            messageId,
            correlationId: message.properties.correlationId,
            type: message.properties.type,
            timestamp: Date.now(),
            headers: {
                ...headers,
                'x-retry-count': deveIrParaDlq ? tentativaAtual : tentativaAtual + 1,
                'x-original-routing-key': message.fields.routingKey,
            },
        };
        await new Promise<void>((resolve, reject) => {
            this.publisherChannel.sendToQueue(destino, message.content, propriedades, error => error ? reject(error) : resolve());
        });
        if (deveIrParaDlq) {
            this.logger.error(`Mensagem encaminhada para DLQ | fila: ${queue} | messageId: ${messageId}`);
        } else {
            this.logger.warn(`Mensagem encaminhada para retry | fila: ${queue} | tentativa: ${tentativaAtual + 1} | delay: ${delay}ms | messageId: ${messageId}`);
        }
    }

    async onModuleDestroy(): Promise<void> {
        try {
            if (this.consumerChannel) await this.consumerChannel.close();
            if (this.publisherChannel) await this.publisherChannel.close();
            if (this.connection) await this.connection.close();
            this.logger.log('Conexão RabbitMQ encerrada corretamente');
        } catch (error) {
            this.logger.error('Erro ao encerrar conexão RabbitMQ', error instanceof Error ? error.stack : String(error));
        }
    }
}