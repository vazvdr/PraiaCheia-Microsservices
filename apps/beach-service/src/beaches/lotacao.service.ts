import { Injectable } from '@nestjs/common';

@Injectable()
export class LotacaoService {

    calcularDensidade(totalUsuarios: number, praia: any): number {
        const largura = praia.largura? Number(
                    praia.largura.replace(
                        /[^0-9.]/g,
                        '',
                    ),
                )
                : 0;
        const extensaoBruta = praia.extensao? Number(
                    praia.extensao.replace(
                        /[^0-9.]/g,
                        '',
                    ),
                )
                : 0;
        const extensaoMetros = extensaoBruta < 10
                ? extensaoBruta * 1000
                : extensaoBruta;
        const areaPraia = largura * extensaoMetros;
        return areaPraia > 0
            ? totalUsuarios / areaPraia
            : 0;
    }
    calcular(totalUsuarios: number, praia: any): string {
        const densidade = this.calcularDensidade(totalUsuarios, praia);
        if (densidade >= 1.5) {
            return 'cheia';
        }
        if (densidade >= 0.5) {
            return 'moderada';
        }
        return 'vazia';
    }
}