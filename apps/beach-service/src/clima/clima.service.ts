import { Injectable, Logger } from '@nestjs/common';
import { HttpService } from '@nestjs/axios';
import { ConfigService } from '@nestjs/config';
import { firstValueFrom } from 'rxjs';
import { Clima } from './clima.types';

@Injectable()
export class ClimaService {
    private readonly logger = new Logger(ClimaService.name);
    constructor(private readonly http: HttpService,
        private readonly config: ConfigService) { }

    async buscar(
        lat: number,
        lon: number,
    ): Promise<Clima | null> {
        const apiKey =
            this.config.get<string>(
                'OPENWEATHER_API_KEY',
            );
        if (!apiKey) {
            this.logger.warn(
                'OPENWEATHER_API_KEY não configurada.',
            );
            return null;
        }
        try {
            const response = await firstValueFrom(
                    this.http.get('https://api.openweathermap.org/data/2.5/weather',{
                            params: {
                                lat,
                                lon,
                                appid:apiKey,
                                units: 'metric',
                                lang: 'pt_br',
                            },
                        },
                    ),
                );
            const data = response.data;
            if (
                !data?.main ||
                !data?.weather?.[0]
            ) {
                this.logger.warn(
                    `Resposta inválida da OpenWeather para ${lat}, ${lon}.`,
                );
                return null;
            }

            return {
                temperatura: data.main.temp,
                descricao: data.weather[0].description,
                icone: data.weather[0].icon,
                umidade: data.main.humidity,
            };
        } catch (error) {
            this.logger.warn(
                `Falha ao buscar clima para ${lat}, ${lon}.`,
            );
            return null;
        }
    }
}