import {
  Body,
  Controller,
  Headers,
  Logger,
  Post,
} from '@nestjs/common';

import { LocationServiceService } from '../src/location-service.service';

import { LocalizacaoDto } from './dto/localizacao.dto';

@Controller('localizacao')
export class LocationServiceController {

  private readonly logger =
    new Logger(LocationServiceController.name);

  constructor(
    private readonly service:
      LocationServiceService,
  ) {}

  @Post()
  atualizarLocalizacao(
    @Headers('x-user-id') userId: string,
    @Body() body: Omit<
      LocalizacaoDto,
      'usuarioId'
    >,
  ) {

    const dto: LocalizacaoDto = {
      usuarioId: userId,
      latitude: body.latitude,
      longitude: body.longitude,
    };

    this.logger.log(
      `Localização recebida | ` +
      `usuarioId: ${dto.usuarioId} | ` +
      `latitude: ${dto.latitude} | ` +
      `longitude: ${dto.longitude}`,
    );

    return this.service.atualizar(dto);
  }
}