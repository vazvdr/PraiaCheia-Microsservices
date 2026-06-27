import { Injectable } from "@nestjs/common";
import { EmailSender } from "../email/email.sender";
import { recuperarSenhaTemplate } from "../email/email.template";

@Injectable()
export class EnviarRecuperacaoSenhaUseCase {

    constructor(
        private readonly sender: EmailSender,
    ) { }

    async enviar(email: string, token: string) {
        const link = `${process.env.FRONTEND_URL}/redefinir-senha?token=${token}`;
        const html = recuperarSenhaTemplate(link);
        await this.sender.enviar(email,
            'Recuperação de senha',
            html,
        );
    }

}