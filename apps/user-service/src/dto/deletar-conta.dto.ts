import { IsNotEmpty, IsString } from 'class-validator';

export class DeletarContaDto {
    @IsString({ message: 'A senha atual deve ser um texto.' })
    @IsNotEmpty({ message: 'A senha atual é obrigatória.' })
    passwordAtual!: string;
}