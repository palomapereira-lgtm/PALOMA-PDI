import { Router } from 'express';
import { z } from 'zod';
import { exigirPapel } from '../../shared/auth/sessao.js';
import { prisma } from '../../shared/database/prisma.js';
import { lojaAtual } from '../../shared/loja-atual.js';
import { readValidated, validate } from '../../shared/middlewares/validate.js';
import { requisicao } from '../../shared/schemas.js';
import {
  daColunaData,
  hojeEmBrasilia,
  horaEmBrasilia,
  inicioDoDia,
  paraColunaData,
  somarDias,
} from '../../shared/tempo.js';
import { calcularPainel, inicioDoPeriodo } from './painel.calculo.js';

const painelRequest = requisicao({
  query: z
    .object({ periodo: z.enum(['hoje', '7dias', '30dias', 'mes']).default('30dias') })
    .strict(),
});

/** `GET /farmacia/painel` — indicadores do período (FR-016). */
export const painelRouter = () => {
  const router = Router();
  router.use(exigirPapel('farmaceutico'));

  router.get('/', validate(painelRequest), async (_req, res) => {
    const { query } = readValidated<z.infer<typeof painelRequest>>(res);
    const agora = new Date();
    const relogio = { hoje: hojeEmBrasilia(agora), hora: horaEmBrasilia(agora) };
    const de = inicioDoPeriodo(query.periodo, relogio.hoje);
    const loja = await lojaAtual();

    const [atendimentos, agendamentos] = await Promise.all([
      prisma.atendimento.findMany({
        where: {
          lojaId: loja.id,
          deletedAt: null,
          realizadoEm: { gte: inicioDoDia(de), lt: inicioDoDia(somarDias(relogio.hoje, 1)) },
        },
        select: { realizadoEm: true, pacienteId: true, valorCobrado: true },
      }),
      prisma.agendamento.findMany({
        where: {
          lojaId: loja.id,
          deletedAt: null,
          data: { gte: paraColunaData(de), lte: paraColunaData(relogio.hoje) },
        },
        select: { data: true, hora: true, status: true },
      }),
    ]);

    res.json(
      calcularPainel(
        query.periodo,
        relogio,
        atendimentos.map((a) => ({
          dia: hojeEmBrasilia(a.realizadoEm),
          pacienteId: a.pacienteId,
          valorCobrado: Number(a.valorCobrado),
        })),
        agendamentos.map((a) => ({ data: daColunaData(a.data), hora: a.hora, status: a.status })),
      ),
    );
  });

  return router;
};
