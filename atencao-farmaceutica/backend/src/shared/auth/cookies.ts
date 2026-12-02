import type { Request, Response } from 'express';
import { env } from '../../config/env.js';

export const COOKIE_SESSAO = 'radar_sessao';

/** Lê um cookie do cabeçalho, sem dependência extra. */
export const lerCookie = (req: Request, nome: string): string | undefined => {
  const cabecalho = req.headers.cookie;
  if (!cabecalho) return undefined;
  for (const parte of cabecalho.split(';')) {
    const [chave, ...resto] = parte.trim().split('=');
    if (chave === nome) return decodeURIComponent(resto.join('='));
  }
  return undefined;
};

export const gravarCookieSessao = (res: Response, token: string, expiraEm: Date) => {
  res.cookie(COOKIE_SESSAO, token, {
    httpOnly: true,
    sameSite: 'lax',
    secure: env.COOKIE_SECURE,
    path: '/',
    expires: expiraEm,
  });
};

export const apagarCookieSessao = (res: Response) => {
  res.clearCookie(COOKIE_SESSAO, {
    httpOnly: true,
    sameSite: 'lax',
    secure: env.COOKIE_SECURE,
    path: '/',
  });
};
