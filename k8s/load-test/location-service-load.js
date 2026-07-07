import http from 'k6/http';
import { sleep, check } from 'k6';

// URL interna Kubernetes
const URL =
    'http://location-service.praia-cheia.svc.cluster.local:3004/localizacao';
export const options = {
    stages: [
        // Aquecimento
        {
            duration: '2m',
            target: 100,
        },
        // Carga média
        {
            duration: '3m',
            target: 500,
        },
        // Carga alta
        {
            duration: '5m',
            target: 1000,
        },
        // Escala intermediária
        {
            duration: '5m',
            target: 2500,
        },
        // Pico
        {
            duration: '10m',
            target: 5000,
        },
        // Mantém pico para observar estabilidade do HPA
        {
            duration: '5m',
            target: 5000,
        },
        // Redução gradual
        {
            duration: '10m',
            target: 0,
        },
    ],
    thresholds: {
        http_req_failed: [
            'rate<0.05',
        ],
        http_req_duration: [
            'p(95)<500',
        ],
    },
};
function gerarUsuario(id) {
    return `usuario-${String(id).padStart(6, '0')}`;
}
export default function () {
    const userId = gerarUsuario(__VU);
    const entrada = JSON.stringify({
        userId: userId,
        latitude: -22.9643,
        longitude: -43.1664,
    });
    const respostaEntrada = http.post(
        URL,
        entrada,
        {
            headers: {
                'Content-Type': 'application/json',
            },
        }
    );
    check(
        respostaEntrada,
        {
            'entrada sucesso':
                (r) =>
                    r.status === 200 ||
                    r.status === 201,
        }
    );
    // usuário permanece na praia
    sleep(60);
    const saida = JSON.stringify({
        userId: userId,
        latitude: -22.9500,
        longitude: -43.2100,
    });
    const respostaSaida = http.post(
        URL,
        saida,
        {
            headers: {
                'Content-Type': 'application/json',
            },
        }
    );
    check(
        respostaSaida,
        {
            'saida sucesso':
                (r) =>
                    r.status === 200 ||
                    r.status === 201,
        }
    );
    sleep(5);
}