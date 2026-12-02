import { Router } from 'express';
import { z } from 'zod';
import { exigirPapel } from '../../shared/auth/sessao.js';
import { prisma } from '../../shared/database/prisma.js';
import { ConflictError } from '../../shared/errors/conflict-error.js';
import { NotFoundError } from '../../shared/errors/not-found-error.js';
import { lojaAtual } from '../../shared/loja-atual.js';
import { readValidated, validate } from '../../shared/middlewares/validate.js';
import { dataSchema, idSchema, requisicao } from '../../shared/schemas.js';
import { daColunaData, paraColunaData } from '../../shared/tempo.js';

const agendaRequest = requisicao({ query: z.object({ data: dataSchema }).strict() });
const statusRequest = requisicao({
  params: idSchema,
  body: z.object({ status: z.enum(['nao_compareceu', 'cancelado']) }).strict(),
});

/** `/farmacia/agenda` e `/farmacia/agendamentos/:id/status` — só farmacêutico (§3.3). */
export const agendaRouter = () => {
  const router = Router();
  router.use(exigirPapel('farmaceutico'));

  router.get('/agenda', validate(agendaRequest), async (_req, res) => {
    const { query } = readValidated<z.infer<typeof agendaRequest>>(res);
    const loja = await lojaAtual();
    const lista = await prisma.agendamento.findMany({
      where: { lojaId: loja.id, data: paraColunaData(query.data), deletedAt: null },
      include: {
        paciente: { select: { id: true, nome: true } },
        exame: { select: { id: true, nome: true } },
      },
      orderBy: [{ hora: 'asc' }, { createdAt: 'asc' }],
    });

    const contar = (status: string) => lista.filter((a) => a.status === status).length;
    res.json({
      data: query.data,
      contadores: {
        agendados: contar('agendado'),
        realizados: contar('realizado'),
        naoCompareceram: contar('nao_compareceu'),
      },
      agendamentos: lista.map((a) => ({
        id: a.id,
        data: daColunaData(a.data),
        hora: a.hora,
        status: a.status,
        paciente: a.paciente,
        exame: a.exame,
      })),
    });
  });

  router.patch('/agendamentos/:id/status', validate(statusRequest), async (_req, res) => {
    const { params, body } = readValidated<z.infer<typeof statusRequest>>(res);
    const existe = await prisma.agendamento.findFirst({
      where: { id: params.id, deletedAt: null },
    });
    if (!existe) throw new NotFoundError('Agendamento não encontrado.');

    // Só sai de "agendado" (data-model.md, transições).
    const mudou = await prisma.agendamento.updateMany({
      where: { id: params.id, status: 'agendado', deletedAt: null },
      data: { status: body.status },
    });
    if (mudou.count === 0) {
      throw new ConflictError('Este agendamento já foi atualizado.', 'AGENDAMENTO_JA_ATUALIZADO');
    }
    res.json({ id: params.id, status: body.status });
  });

  return router;
};
