import { Body, Controller, Post } from '@nestjs/common';
import { LocationServiceService } from '../src/location-service.service';
import { LocalizacaoDto } from './dto/localizacao.dto';

@Controller('localizacao')
export class LocationServiceController {

  constructor(
    private readonly service:
      LocationServiceService,
  ) { }

  @Post()
  atualizarLocalizacao(@Body() dto: LocalizacaoDto,) {
    return this.service.atualizar(dto);
  }

}