import { Injectable } from '@nestjs/common';
import { BrevoClient } from '@getbrevo/brevo';

@Injectable()
export class EmailProvider {
    private readonly brevo = new BrevoClient({
        apiKey: process.env.BREVO_API_KEY!,
    });

    constructor() { }

    async enviar(to: string, subject: string, html: string) {
        return this.brevo.transactionalEmails.sendTransacEmail({
            sender: { name: process.env.BREVO_SENDER_NAME ?? 'Praia Cheia',
                email: process.env.BREVO_SENDER_EMAIL!},
            to: [{ email: to }],
            subject,
            htmlContent: html,
        });
    }
}