import { Router } from 'express';
import type { z } from 'zod';
import { gravarCookieSessao } from '../../shared/auth/cookies.js';
import { criarSessao } from '../../shared/auth/sessao.js';
import { readValidated, validate } from '../../shared/middlewares/validate.js';
import { contasRepository } from './contas.repository.js';
import { criarContaRequest } from './contas.schemas.js';
import { makeContasService } from './contas.service.js';

/** `POST /contas`: cria a conta do paciente e já abre a sessão. */
export const contasRouter = () => {
  const service = makeContasService(contasRepository);
  const router = Router();

  router.post('/', validate(criarContaRequest), async (_req, res) => {
    const { body } = readValidated<z.infer<typeof criarContaRequest>>(res);
    const { usuarioId } = await service.criar(body);
    const sessao = await criarSessao(usuarioId, 'paciente');
    gravarCookieSessao(res, sessao.token, sessao.expiraEm);
    res.status(201).json({ ok: true });
  });

  return router;
};
