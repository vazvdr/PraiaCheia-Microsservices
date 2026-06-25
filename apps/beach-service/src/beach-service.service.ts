import { Injectable } from '@nestjs/common';

@Injectable()
export class BeachServiceService {
  getHello(): string {
    return 'Hello World!';
  }
}
