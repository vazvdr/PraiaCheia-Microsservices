import { BadRequestException, Body, Controller, Headers, Post } from '@nestjs/common';
import { LocalizacaoDto } from './dto/localizacao.dto';
import { LocationServiceService } from './location-service.service';

type OrigemLocalizacao = 'foreground' | 'background' | 'unknown';

@Controller('localizacao')
export class LocationServiceController {
  constructor(private readonly service: LocationServiceService) { }

  @Post()
  atualizarLocalizacao(
    @Headers('x-user-id') userId: string,
    @Headers('x-location-source') origem: string | undefined,
    @Body() body: Omit<LocalizacaoDto, 'usuarioId'>,
  ) {
    let origemValidada: OrigemLocalizacao = 'unknown';

    if (origem === 'foreground' || origem === 'background') {
      origemValidada = origem;
    } else if (origem !== undefined && origem !== 'unknown') {
      throw new BadRequestException('Origem da localização inválida.');
    }

    const dto: LocalizacaoDto = {
      usuarioId: userId,
      latitude: body.latitude,
      longitude: body.longitude,
    };

    return this.service.atualizar(dto, origemValidada);
  }
}