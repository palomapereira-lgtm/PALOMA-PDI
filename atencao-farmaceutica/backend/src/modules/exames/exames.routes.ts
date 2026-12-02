import { Router } from 'express';
import { z } from 'zod';
import { exigirPapel } from '../../shared/auth/sessao.js';
import { readValidated, validate } from '../../shared/middlewares/validate.js';
import { requisicao } from '../../shared/schemas.js';
import { examesService } from './exames.service.js';

const listarFarmaciaRequest = requisicao({
  query: z.object({ incluirInativos: z.enum(['true', 'false']).default('false') }).strict(),
});

/** `GET /me/exames`: exames ativos para o paciente. */
export const examesPacienteRouter = () => {
  const router = Router();
  router.get('/', exigirPapel('paciente'), async (_req, res) => {
    res.json({ data: await examesService.listar(false) });
  });
  return router;
};

/** `GET /farmacia/exames`: catálogo para o farmacêutico. */
export const examesFarmaciaRouter = () => {
  const router = Router();
  router.get(
    '/',
    exigirPapel('farmaceutico'),
    validate(listarFarmaciaRequest),
    async (_req, res) => {
      const { query } = readValidated<z.infer<typeof listarFarmaciaRequest>>(res);
      res.json({ data: await examesService.listar(query.incluirInativos === 'true') });
    },
  );
  return router;
};
