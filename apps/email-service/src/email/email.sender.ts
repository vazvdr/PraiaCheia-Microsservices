import { Injectable } from '@nestjs/common';
import { EmailProvider } from './email.provider';

@Injectable()
export class EmailSender {
    constructor(
        private readonly provider: EmailProvider,
    ) { }

    async enviar(
        to: string,
        subject: string,
        html: string,
    ) {
        return this.provider.enviar(
            to,
            subject,
            html,
        );
    }
}