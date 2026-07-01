import { Module } from '@nestjs/common';
import { LocationServiceController } from './location-service.controller';
import { LocationServiceService } from './location-service.service';
import { AtualizarLocalizacaoUseCase } from './usecases/atualizar-localizacao.usecase';
import { RabbitMQModule } from '@app/common';
import { ConfigModule } from '@nestjs/config';
import { RedisService } from './redis/redis.service';

@Module({
  imports: [
    ConfigModule.forRoot({
      isGlobal: true,
    }),
    RabbitMQModule,
  ],
  controllers: [LocationServiceController],
  providers: [LocationServiceService, AtualizarLocalizacaoUseCase, RedisService],
})
export class LocationServiceModule { }
