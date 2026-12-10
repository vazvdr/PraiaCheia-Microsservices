import { IsEmail, IsNotEmpty, IsString, MinLength } from 'class-validator';

export class LoginUsuarioDto {
    @IsString({ message: 'O email deve ser um texto.' })
    @IsNotEmpty({ message: 'O email é obrigatório.' })
    @IsEmail({}, { message: 'Informe um email válido.' })
    email!: string;

    @IsString({ message: 'A senha deve ser um texto.' })
    @IsNotEmpty({ message: 'A senha é obrigatória.' })
    @MinLength(4, { message: 'A senha deve conter pelo menos 4 caracteres.' })
    password!: string;
}