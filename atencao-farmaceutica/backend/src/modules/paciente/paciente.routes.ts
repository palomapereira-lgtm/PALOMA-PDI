import { Router } from 'express';
import { z } from 'zod';
import { exigirPapel, pacienteDaSessao } from '../../shared/auth/sessao.js';
import { prisma } from '../../shared/database/prisma.js';
import { NotFoundError } from '../../shared/errors/not-found-error.js';
import { readValidated, validate } from '../../shared/middlewares/validate.js';
import { dataSchema, horaSchema, requisicao } from '../../shared/schemas.js';
import { agendamentosService } from '../agendamentos/agendamentos.service.js';
import { atendimentosPacienteRouter } from '../atendimentos/atendimentos.routes.js';
import { examesPacienteRouter } from '../exames/exames.routes.js';

const horariosRequest = requisicao({
  query: z.object({ exameId: z.string().uuid().optional(), data: dataSchema }).strict(),
});

const diasRequest = requisicao({
  query: z.object({ exameId: z.string().uuid().optional() }).strict(),
});

const agendarRequest = requisicao({
  body: z.object({ exameId: z.string().uuid(), data: dataSchema, hora: horaSchema }).strict(),
});

/**
 * Área do paciente (`/me/...`). Tudo é filtrado pelo paciente da sessão; nenhum id de
 * paciente vem do navegador (research.md R5).
 */
export const pacienteRouter = () => {
  const router = Router();
  router.use(exigirPapel('paciente'));

  router.get('/', async (req, res) => {
    const paciente = await prisma.paciente.findFirst({
      where: { id: pacienteDaSessao(req), deletedAt: null },
      select: { nome: true },
    });
    if (!paciente) throw new NotFoundError('Paciente não encontrado.');
    res.json({ nome: paciente.nome });
  });

  router.use('/exames', examesPacienteRouter());
  router.use('/atendimentos', atendimentosPacienteRouter());

  router.get('/dias-disponiveis', validate(diasRequest), async (_req, res) => {
    res.json({ data: await agendamentosService.diasDisponiveis() });
  });

  router.get('/horarios-livres', validate(horariosRequest), async (_req, res) => {
    const { query } = readValidated<z.infer<typeof horariosRequest>>(res);
    res.json({ data: await agendamentosService.horariosLivres(query.data) });
  });

  router.get('/agendamentos', async (req, res) => {
    res.json({ data: await agendamentosService.futurosDoPaciente(pacienteDaSessao(req)) });
  });

  router.post('/agendamentos', validate(agendarRequest), async (req, res) => {
    const { body } = readValidated<z.infer<typeof agendarRequest>>(res);
    res.status(201).json(await agendamentosService.agendar(pacienteDaSessao(req), body));
  });

  return router;
};
