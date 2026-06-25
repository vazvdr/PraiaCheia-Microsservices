import { Module } from '@nestjs/common';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { HttpModule } from '@nestjs/axios';
import { JwtModule } from '@nestjs/jwt';

import { ApiGatewayController } from './api-gateway.controller';
import { ApiGatewayService } from './api-gateway.service';
import { JwtAuthGuard } from './guards/jwt-auth.guard';

@Module({
  imports: [ConfigModule.forRoot({isGlobal: true}),
    HttpModule,
    JwtModule.registerAsync({
      imports: [ ConfigModule],
      inject: [ ConfigService],
      useFactory: ( config: ConfigService) => ({
        secret:
          config.get<string>(
            'JWT_SECRET',
          ),
      }),
    }),
  ],
  controllers: [ApiGatewayController],
  providers: [ ApiGatewayService, JwtAuthGuard],
})

export class ApiGatewayModule { }