import { IsEmail, IsNotEmpty, IsString } from 'class-validator';

export class RecuperarSenhaDto {
    @IsString({ message: 'O email deve ser um texto.' })
    @IsNotEmpty({ message: 'O email é obrigatório.' })
    @IsEmail({}, { message: 'Informe um email válido.' })
    email!: string;
}