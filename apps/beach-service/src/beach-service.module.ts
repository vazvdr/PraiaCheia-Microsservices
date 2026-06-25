import { Module } from '@nestjs/common';
import { BeachServiceController } from './beach-service.controller';
import { BeachServiceService } from './beach-service.service';

@Module({
  imports: [],
  controllers: [BeachServiceController],
  providers: [BeachServiceService],
})
export class BeachServiceModule {}
