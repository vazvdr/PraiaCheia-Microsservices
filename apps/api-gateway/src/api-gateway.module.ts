import { Module } from '@nestjs/common';
import {
    ConfigModule,
    ConfigService,
} from '@nestjs/config';


import {
    HttpModule,
} from '@nestjs/axios';


import {
    JwtModule,
} from '@nestjs/jwt';


import {
    ApiGatewayController,
} from './api-gateway.controller';


import {
    ApiGatewayService,
} from './api-gateway.service';


import {
    JwtAuthGuard,
} from './guards/jwt-auth.guard';


import {
    PraiasRateLimitGuard,
} from '../src/guards/praias-rate-limit.guards';


import {
    RedisModule,
} from './redis/redis.module';


@Module({

    imports: [

        ConfigModule.forRoot({

            isGlobal: true,

            envFilePath:
                'apps/api-gateway/.env',

        }),


        HttpModule,


        JwtModule.registerAsync({

            imports: [
                ConfigModule,
            ],

            inject: [
                ConfigService,
            ],

            useFactory: (
                config: ConfigService,
            ) => ({

                secret:
                    config.get<string>(
                        'JWT_SECRET',
                    ),

            }),

        }),


        RedisModule,

    ],


    controllers: [
        ApiGatewayController,
    ],


    providers: [

        ApiGatewayService,

        JwtAuthGuard,

        PraiasRateLimitGuard,

    ],

})
export class ApiGatewayModule {}