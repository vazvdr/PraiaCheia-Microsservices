export interface Praia {
    nome: string;
    tipo: string;
    centro: {
        lat: number;
        lon: number;
    };
    bairro: string;
    cidade: string;
    estado: string;
    largura: string;
    extensao: string;
    informacoes?: string;
    perimetro?: [number, number][];
}