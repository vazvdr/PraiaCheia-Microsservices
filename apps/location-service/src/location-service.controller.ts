import { Body, Controller, Headers, Logger, Post,} from '@nestjs/common';
import { LocationServiceService } from '../src/location-service.service';
import { LocalizacaoDto } from './dto/localizacao.dto';

@Controller('localizacao')
export class LocationServiceController {

  constructor( private readonly service: LocationServiceService ) {}

  @Post()
  atualizarLocalizacao(@Headers('x-user-id') userId: string, @Body() body: Omit<LocalizacaoDto, 'usuarioId'>) {
    const dto: LocalizacaoDto = {
      usuarioId: userId,
      latitude: body.latitude,
      longitude: body.longitude,
    };
    return this.service.atualizar(dto);
  }
}