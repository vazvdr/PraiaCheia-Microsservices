import { IsNotEmpty, IsString, MinLength } from 'class-validator';

export class RedefinirSenhaDto {
  @IsString({ message: 'O token deve ser um texto.' })
  @IsNotEmpty({ message: 'O token é obrigatório.' })
  token!: string;

  @IsString({ message: 'A nova senha deve ser um texto.' })
  @IsNotEmpty({ message: 'A nova senha é obrigatória.' })
  @MinLength(4, { message: 'A nova senha deve conter pelo menos 4 caracteres.' })
  novaPassword!: string;
}