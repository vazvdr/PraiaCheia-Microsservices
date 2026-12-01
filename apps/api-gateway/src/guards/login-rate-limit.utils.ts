import { createHash } from 'node:crypto';

export const LOGIN_MAX_ATTEMPTS = 3;
export const LOGIN_WINDOW_SECONDS = 15 * 60;
export const LOGIN_BLOCK_SECONDS = 15 * 60;

export function gerarChavesLogin(ip: string, email: string) {
  const identificador = createHash('sha256').update(`${ip}:${email.trim().toLowerCase()}`).digest('hex');

  return {
    tentativas: `login:attempts:${identificador}`,
    bloqueio: `login:blocked:${identificador}`,
  };
}
