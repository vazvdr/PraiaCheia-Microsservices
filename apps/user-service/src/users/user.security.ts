import { Injectable } from '@nestjs/common';
import * as argon2 from 'argon2';

@Injectable()
export class UserSecurity {
    hash(
        senha: string,
    ) {
        return argon2.hash(
            senha,
        );
    }

    verificar(
        hash: string,
        senha: string,
    ) {
        return argon2.verify(
            hash,
            senha,
        );
    }
}