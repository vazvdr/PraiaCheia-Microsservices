import { IsEmail, IsNotEmpty, IsString, IsUUID, Matches } from 'class-validator';

export class PerfilUsuarioDto {
    @IsUUID('4', { message: 'O ID do usuário deve ser um UUID válido.' })
    id!: string;

    @IsString({ message: 'O nome deve ser um texto.' })
    @IsNotEmpty({ message: 'O nome é obrigatório.' })
    @Matches(/^(?=(?:.*[A-Za-zÀ-ÖØ-öø-ÿ]){4,})[A-Za-zÀ-ÖØ-öø-ÿ\s]+$/, {
        message: 'O nome deve conter pelo menos 4 letras.',
    })
    nome!: string;

    @IsEmail({}, { message: 'Informe um email válido.' })
    email!: string;

    @IsString({ message: 'O telefone deve ser um texto.' })
    @Matches(/^\d{11}$/, {
        message: 'O telefone deve conter exatamente 11 números, incluindo o DDD.',
    })
    telefone!: string;
}