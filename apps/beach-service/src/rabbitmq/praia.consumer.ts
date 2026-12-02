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

    async onModuleInit() {
        const channel = this.rabbitMQ.getChannel();
        const queue = 'beach-service';
        await channel.assertQueue(queue, { durable: true });
        await channel.bindQueue(queue, 'praia-cheia.events', 'usuario.entrou.praia');
        await channel.bindQueue(queue, 'praia-cheia.events', 'usuario.saiu.praia');

        channel.consume(queue, async message => {
            if (!message) return;
            try {
                const routingKey = message.fields.routingKey;
                const payload = JSON.parse(message.content.toString());
                if (routingKey === 'usuario.entrou.praia') {
                    this.logger.log(
                        `🏖️ Usuário ${payload.usuarioId} entrou na praia: ${payload.praiaNome}`,
                    );
                    await this.usuarioEntrouPraia.executar(payload);
                }
                if (routingKey === 'usuario.saiu.praia') {
                    this.logger.log(
                        `🚶 Usuário ${payload.usuarioId} saiu da praia: ${payload.praiaNome}`,
                    );
                    await this.usuarioSaiuPraia.executar(payload);
                }
                channel.ack(message);
            } catch (error) {
                this.logger.error(
                    'Erro ao processar evento recebido do RabbitMQ',
                    error instanceof Error ? error.stack : String(error),
                );
                channel.nack(message, false, false);
            }
        });
    }
}
