import { Injectable, OnModuleDestroy, OnModuleInit } from '@nestjs/common';
import * as amqp from 'amqplib';

@Injectable()
export class RabbitMQService
    implements OnModuleInit, OnModuleDestroy {
    private connection!: amqp.ChannelModel;
    private channel!: amqp.Channel;

    async onModuleInit() {
        this.connection = await amqp.connect(
            process.env.RABBITMQ_URL ??
            'amqp://localhost:5672',
        );
        this.channel = await this.connection.createChannel();
        await this.channel.assertExchange(
            'praia-cheia.events',
            'topic', {
            durable: true,
        },
        );
    }

    async publish(routingKey: string, payload: unknown) {
        this.channel.publish(
            'praia-cheia.events',
            routingKey,
            Buffer.from(
                JSON.stringify(payload),
            ), {
            persistent: true,
        },
        );
    }

    async onModuleDestroy() {
        if (this.channel) {
            await this.channel.close();
        }
        if (this.connection) {
            await this.connection.close();
        }
    }
}