import type { NextFunction, Request, Response } from 'express';
import { AppError } from '../errors/app-error.js';

/**
 * POST com corpo precisa ser JSON: um formulário de outro site não consegue enviar
 * `application/json` sem permissão do navegador (proteção contra CSRF — research.md R4).
 * PATCH e DELETE de outro site já são barrados pelo navegador.
 */
export const exigirJson = (req: Request, _res: Response, next: NextFunction) => {
  if (req.method === 'POST' && !req.is('application/json')) {
    return next(new AppError('Envie os dados em JSON.', 415, 'TIPO_NAO_SUPORTADO'));
  }
  next();
};
