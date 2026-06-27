import { Injectable } from '@nestjs/common';
import * as nodemailer from 'nodemailer';

@Injectable()
export class EmailProvider {

    private readonly transporter = nodemailer.createTransport({
            host: process.env.SMTP_HOST,
            port: Number(process.env.SMTP_PORT),
            secure: false,
            auth: {
                user: process.env.SMTP_USER,
                pass: process.env.SMTP_PASS,
            },
        });

    async enviar(to: string, subject: string, html: string) {
        return this.transporter.sendMail({
            from: `"Praia Cheia" <${process.env.SMTP_USER}>`,
            to,
            subject,
            html,
        });
    }
}