import { Injectable, OnModuleInit } from '@nestjs/common';
import * as amqp from 'amqplib';

@Injectable()
export class RabbitMQConsumerService
    implements OnModuleInit {
    constructor() { }
    async onModuleInit() {
        const connection = await amqp.connect(
            process.env.RABBITMQ_URL ??
            'amqp://localhost:5672',
        );
        const channel = await connection.createChannel();
        await channel.assertExchange(
            'praia-cheia.events',
            'topic',
            {
                durable: true,
            },
        );
        const queue = await channel.assertQueue(
            'usuario.recuperar-senha',{
                durable: true,
            },
        );
        await channel.bindQueue(
            queue.queue,
            'praia-cheia.events',
            'usuario.recuperar-senha',
        );
        channel.consume(
            queue.queue,
            async (msg) => {
                if (!msg) return;
                const payload =
                    JSON.parse(
                        msg.content.toString(),
                    );
                channel.ack(msg);
            },
        );
    }
}