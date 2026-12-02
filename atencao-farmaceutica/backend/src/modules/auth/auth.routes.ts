import { Router } from 'express';
import type { z } from 'zod';
import { apagarCookieSessao, gravarCookieSessao } from '../../shared/auth/cookies.js';
import { encerrarSessao, NaoAutenticadoError } from '../../shared/auth/sessao.js';
import { readValidated, validate } from '../../shared/middlewares/validate.js';
import { entrarFarmaceuticoRequest, entrarPacienteRequest } from './auth.schemas.js';
import { authService } from './auth.service.js';

export const authRouter = () => {
  const router = Router();

  router.post('/paciente/entrar', validate(entrarPacienteRequest), async (req, res) => {
    const { body } = readValidated<z.infer<typeof entrarPacienteRequest>>(res);
    const sessao = await authService.entrarPaciente(body.cpf, body.senha, req.ip ?? '');
    gravarCookieSessao(res, sessao.token, sessao.expiraEm);
    res.status(204).send();
  });

  router.post('/farmaceutico/entrar', validate(entrarFarmaceuticoRequest), async (req, res) => {
    const { body } = readValidated<z.infer<typeof entrarFarmaceuticoRequest>>(res);
    const sessao = await authService.entrarFarmaceutico(body.email, body.senha, req.ip ?? '');
    gravarCookieSessao(res, sessao.token, sessao.expiraEm);
    res.status(204).send();
  });

  router.post('/sair', async (req, res) => {
    if (req.sessao) await encerrarSessao(req.sessao.tokenHash);
    apagarCookieSessao(res);
    res.status(204).send();
  });

  router.get('/eu', (req, res) => {
    if (!req.sessao) throw new NaoAutenticadoError();
    res.json({ papel: req.sessao.papel, nome: req.sessao.nome });
  });

  return router;
};
