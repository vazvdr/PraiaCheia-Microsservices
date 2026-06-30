import { Module } from '@nestjs/common';
import { BeachServiceController } from './beach-service.controller';
import { BeachServiceService } from './beach-service.service';
import { BeachRepository } from './beaches/beach.repository';
import { ListarPraiasUseCase } from './usecases/listar-praias.usecase';

@Module({
  imports: [],
  controllers: [BeachServiceController],
  providers: [BeachServiceService, BeachRepository, ListarPraiasUseCase],
})
export class BeachServiceModule {}
