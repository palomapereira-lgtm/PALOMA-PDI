import { Router } from 'express';
import { z } from 'zod';
import { exigirPapel, pacienteDaSessao, sessaoDe } from '../../shared/auth/sessao.js';
import { readValidated, validate } from '../../shared/middlewares/validate.js';
import { idSchema, requisicao } from '../../shared/schemas.js';
import { atendimentosService, resultadoParaPaciente } from './atendimentos.service.js';

const dados = z.object({
  exameId: z.string().uuid(),
  realizadoEm: z.iso.datetime({ offset: true }).transform((v) => new Date(v)),
  valorResultado: z.string().max(30),
  valorCobrado: z.string().max(30),
  observacao: z.string().max(2000).nullish(),
});

const registrarRequest = requisicao({
  body: dados
    .extend({ pacienteId: z.string().uuid(), agendamentoId: z.string().uuid().nullish() })
    .strict(),
});
const editarRequest = requisicao({ body: dados.strict(), params: idSchema });
const porIdRequest = requisicao({ params: idSchema });
const listarPacienteRequest = requisicao({
  query: z.object({ limit: z.coerce.number().int().positive().max(100).optional() }).strict(),
});

/** `/farmacia/atendimentos`: só farmacêutico. */
export const atendimentosFarmaciaRouter = () => {
  const router = Router();
  router.use(exigirPapel('farmaceutico'));

  router.post('/', validate(registrarRequest), async (req, res) => {
    const { body } = readValidated<z.infer<typeof registrarRequest>>(res);
    res.status(201).json(await atendimentosService.registrar(sessaoDe(req).usuarioId, body));
  });

  router.get('/:id', validate(porIdRequest), async (_req, res) => {
    const { params } = readValidated<z.infer<typeof porIdRequest>>(res);
    res.json(await atendimentosService.obter(params.id));
  });

  router.patch('/:id', validate(editarRequest), async (_req, res) => {
    const { params, body } = readValidated<z.infer<typeof editarRequest>>(res);
    res.json(await atendimentosService.editar(params.id, body));
  });

  router.delete('/:id', validate(porIdRequest), async (_req, res) => {
    const { params } = readValidated<z.infer<typeof porIdRequest>>(res);
    await atendimentosService.excluir(params.id);
    res.status(204).send();
  });

  router.get('/:id/comprovante', validate(porIdRequest), async (_req, res) => {
    const { params } = readValidated<z.infer<typeof porIdRequest>>(res);
    res.json(await atendimentosService.comprovante(params.id));
  });

  return router;
};

/** `/me/atendimentos`: resultados do próprio paciente (sem valor cobrado). */
export const atendimentosPacienteRouter = () => {
  const router = Router();

  router.get('/', validate(listarPacienteRequest), async (req, res) => {
    const { query } = readValidated<z.infer<typeof listarPacienteRequest>>(res);
    const lista = await atendimentosService.doPaciente(pacienteDaSessao(req), query.limit);
    res.json({ data: lista.map(resultadoParaPaciente) });
  });

  router.get('/:id/comprovante', validate(porIdRequest), async (req, res) => {
    const { params } = readValidated<z.infer<typeof porIdRequest>>(res);
    res.json(await atendimentosService.comprovante(params.id, pacienteDaSessao(req)));
  });

  return router;
};
