import { Controller, Get } from '@nestjs/common';
import { BeachServiceService } from './beach-service.service';

@Controller('praias')
export class BeachServiceController {

  constructor(
    private readonly service: BeachServiceService,
  ) { }

  @Get()
  listarPraias() {
    return this.service.listarPraias();
  }

  @Get('health')
  health() {
    return {
      status: 'UP',
      service: 'beach-service',
      timestamp: new Date().toISOString(),
    };
  }

}