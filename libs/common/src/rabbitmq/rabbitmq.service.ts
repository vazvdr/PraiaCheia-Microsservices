import { Injectable, OnModuleDestroy, OnModuleInit } from '@nestjs/common';
import { connect, Channel } from 'amqplib';

@Injectable()
export class RabbitMQService
    implements OnModuleInit, OnModuleDestroy {
    private connection: any;
    private channel!: Channel;
    async onModuleInit() {
        this.connection = await connect(
                process.env.RABBITMQ_URL ??
                'amqp://localhost:5672',
            );
        this.channel = await this.connection.createChannel();
        await this.channel.assertExchange(
            'praia-cheia.events',
            'topic',
            {
                durable: true,
            },
        );
    }
    getChannel(): Channel {
        return this.channel;
    }
    async publish(
        routingKey: string,
        payload: unknown,
    ) {
        this.channel.publish(
            'praia-cheia.events',
            routingKey,
            Buffer.from(
                JSON.stringify(payload),
            ),
        );
    }
    async onModuleDestroy() {
        await this.channel?.close();
        await this.connection?.close();
    }
}