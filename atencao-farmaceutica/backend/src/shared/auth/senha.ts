import { randomBytes, scrypt, timingSafeEqual } from 'node:crypto';
import { promisify } from 'node:util';

/**
 * Hash de senha com scrypt (node:crypto, sem dependência nativa) — research.md R4.
 * Formato guardado: `scrypt$N$r$p$sal$hash` (base64url), para poder subir o custo depois.
 */
const scryptAsync = promisify(scrypt) as (
  senha: string,
  sal: Buffer,
  tamanho: number,
  opcoes: { N: number; r: number; p: number; maxmem: number },
) => Promise<Buffer>;

const N = 16384;
const R = 8;
const P = 1;
const TAMANHO = 64;
const MAXMEM = 64 * 1024 * 1024;

export const gerarHashSenha = async (senha: string): Promise<string> => {
  const sal = randomBytes(16);
  const hash = await scryptAsync(senha, sal, TAMANHO, { N, r: R, p: P, maxmem: MAXMEM });
  return ['scrypt', N, R, P, sal.toString('base64url'), hash.toString('base64url')].join('$');
};

export const conferirSenha = async (senha: string, guardado: string): Promise<boolean> => {
  const [algoritmo, n, r, p, sal, hash] = guardado.split('$');
  if (algoritmo !== 'scrypt' || !n || !r || !p || !sal || !hash) return false;

  const esperado = Buffer.from(hash, 'base64url');
  const calculado = await scryptAsync(senha, Buffer.from(sal, 'base64url'), esperado.length, {
    N: Number(n),
    r: Number(r),
    p: Number(p),
    maxmem: MAXMEM,
  });
  return calculado.length === esperado.length && timingSafeEqual(calculado, esperado);
};
