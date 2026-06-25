import { Controller, Get } from '@nestjs/common';
import { BeachServiceService } from './beach-service.service';

@Controller()
export class BeachServiceController {
  constructor(private readonly beachServiceService: BeachServiceService) {}

  @Get()
  getHello(): string {
    return this.beachServiceService.getHello();
  }
}
