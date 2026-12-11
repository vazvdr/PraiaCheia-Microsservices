import { Injectable, Logger, OnModuleInit } from '@nestjs/common';
import { RabbitMQCenter } from '@app/common';
import { EnviarRecuperacaoSenhaUseCase } from '../usecases/enviar-recuperacao-senha.usecase';

@Injectable()
export class RabbitMQEmailService implements OnModuleInit {
    private readonly logger = new Logger(RabbitMQEmailService.name);

    constructor(
        private readonly rabbitMQ: RabbitMQCenter,
        private readonly enviarRecuperacaoSenhaUseCase: EnviarRecuperacaoSenhaUseCase,
    ) { }

    async onModuleInit(): Promise<void> {
        const channel = this.rabbitMQ.getChannel();
        const exchange = 'praia-cheia.events';
        const queue = 'usuario.recuperar-senha';

        await channel.assertExchange(exchange, 'topic', { durable: true });
        await channel.assertQueue(queue, { durable: true });
        await channel.bindQueue(queue, exchange, 'usuario.recuperar-senha');
        await this.rabbitMQ.configurarRetry(queue);
        await channel.prefetch(1);

        await channel.consume(queue, async message => {
            if (!message) return;
            const messageId = message.properties.messageId ?? 'sem-id';
            try {
                const payload = JSON.parse(message.content.toString());
                await this.enviarRecuperacaoSenhaUseCase.enviar(payload.email, payload.token);
                channel.ack(message);
                this.logger.log(`E-mail processado | fila: ${queue} | messageId: ${messageId}`);
            } catch (error) {
                this.logger.error(`Erro ao enviar e-mail de recuperação | fila: ${queue} | messageId: ${messageId}`, error instanceof Error ? error.stack : String(error));

                try {
                    await this.rabbitMQ.encaminharFalha(queue, message);
                    channel.ack(message);
                } catch (retryError) {
                    this.logger.error(`Falha ao encaminhar mensagem para retry/DLQ | fila: ${queue} | messageId: ${messageId}`, retryError instanceof Error ? retryError.stack : String(retryError));
                    channel.nack(message, false, true);
                }
            }
        });
        this.logger.log(`Consumer iniciado | fila: ${queue} | routingKey: usuario.recuperar-senha`);
    }
}
