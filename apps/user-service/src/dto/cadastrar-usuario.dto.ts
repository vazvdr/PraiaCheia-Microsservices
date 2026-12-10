import { IsEmail, IsNotEmpty, IsString, Matches, MinLength } from 'class-validator';

export class CadastrarUsuarioDto {
    @IsString({ message: 'O nome deve ser um texto.' })
    @IsNotEmpty({ message: 'O nome é obrigatório.' })
    @Matches(/^(?=(?:.*[A-Za-zÀ-ÖØ-öø-ÿ]){4,})[A-Za-zÀ-ÖØ-öø-ÿ\s]+$/, {
        message: 'O nome deve conter pelo menos 4 letras.',
    })
    nome!: string;

    @IsString({ message: 'O email deve ser um texto.' })
    @IsNotEmpty({ message: 'O email é obrigatório.' })
    @IsEmail({}, { message: 'Informe um email válido.' })
    email!: string;

    @IsString({ message: 'O telefone deve ser um texto.' })
    @Matches(/^\d{11}$/, {
        message: 'O telefone deve conter exatamente 11 números, incluindo o DDD.',
    })
    telefone!: string;

    @IsString({ message: 'A senha deve ser um texto.' })
    @MinLength(4, { message: 'A senha deve conter pelo menos 4 caracteres.' })
    password!: string;
}
