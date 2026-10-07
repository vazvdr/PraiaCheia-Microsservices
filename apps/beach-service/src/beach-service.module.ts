
import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { BeachServiceController } from './beach-service.controller';
import { BeachServiceService } from './beach-service.service';
import { BeachRepository } from './beaches/beach.repository';
import { ListarPraiasUseCase } from './usecases/listar-praias.usecase';
import { RabbitMQModule } from '@app/common';
import { RedisModule } from './redis/redis.module';
import { UsuarioEntrouPraiaUseCase } from './usecases/usuario-entrou-praia.usecase';
import { UsuarioSaiuPraiaUseCase } from './usecases/usuario-saiu-praia.usecase';
import { PraiaConsumer } from './rabbitmq/praia.consumer';
import { LotacaoService } from './beaches/lotacao.service';
import { HttpModule } from '@nestjs/axios';
import { ClimaService } from './clima/clima.service';

@Module({
    imports: [
        ConfigModule.forRoot({
            isGlobal: true,
            envFilePath:
                'apps/beach-service/.env',
        }),
        RabbitMQModule,
        RedisModule,
        HttpModule,
    ],
    controllers: [ BeachServiceController],
    providers: [ BeachServiceService, BeachRepository, ListarPraiasUseCase, UsuarioEntrouPraiaUseCase, UsuarioSaiuPraiaUseCase,
        PraiaConsumer, LotacaoService, ClimaService],
})
export class BeachServiceModule {}