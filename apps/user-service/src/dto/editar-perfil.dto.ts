import { IsEmail, IsNotEmpty, IsOptional, IsString, Matches, MinLength } from 'class-validator';

export class EditarPerfilDto {
  @IsOptional()
  @IsString({ message: 'O nome deve ser um texto.' })
  @Matches(/^(?=(?:.*[A-Za-zÀ-ÖØ-öø-ÿ]){4,})[A-Za-zÀ-ÖØ-öø-ÿ\s]+$/, {
    message: 'O nome deve conter pelo menos 4 letras.',
  })
  nome?: string;

  @IsOptional()
  @IsString({ message: 'O email deve ser um texto.' })
  @IsEmail({}, { message: 'Informe um email válido.' })
  email?: string;

  @IsString({ message: 'A senha atual deve ser um texto.' })
  @IsNotEmpty({ message: 'A senha atual é obrigatória.' })
  passwordAtual!: string;

  @IsOptional()
  @IsString({ message: 'O telefone deve ser um texto.' })
  @Matches(/^\d{11}$/, {
    message: 'O telefone deve conter exatamente 11 números, incluindo o DDD.',
  })
  telefone?: string;

  @IsOptional()
  @IsString({ message: 'A nova senha deve ser um texto.' })
  @MinLength(4, { message: 'A nova senha deve conter pelo menos 4 caracteres.' })
  novaPassword?: string;
}