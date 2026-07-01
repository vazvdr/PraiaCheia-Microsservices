import { Injectable, OnModuleInit } from '@nestjs/common';
import { RabbitMQService } from '@app/common';
import { UsuarioEntrouPraiaUseCase } from '../usecases/usuario-entrou-praia.usecase';
import { UsuarioSaiuPraiaUseCase } from '../usecases/usuario-saiu-praia.usecase';

@Injectable()
export class PraiaConsumer implements OnModuleInit {

    constructor(
        private readonly rabbitMQ: RabbitMQService,
        private readonly usuarioEntrouPraia: UsuarioEntrouPraiaUseCase,
        private readonly usuarioSaiuPraia: UsuarioSaiuPraiaUseCase,
    ) { }

    async onModuleInit() {
        const channel = this.rabbitMQ.getChannel();
        const queue = 'beach-service';

        await channel.assertQueue(queue, {
            durable: true,
        },
        );
        await channel.bindQueue(queue,
            'praia-cheia.events',
            'usuario.entrou.praia',
        );
        await channel.bindQueue(queue,
            'praia-cheia.events',
            'usuario.saiu.praia',
        );
        channel.consume(queue, async message => {
            if (!message) {
                return;
            }
            const routingKey = message.fields.routingKey;
            const payload = JSON.parse(message.content.toString());
            if (routingKey === 'usuario.entrou.praia') {
                await this.usuarioEntrouPraia.executar(payload);
            }
            if (routingKey === 'usuario.saiu.praia') {
                await this.usuarioSaiuPraia.executar(
                    payload,
                );
            }
            channel.ack(message);
        },
        );
    }
}