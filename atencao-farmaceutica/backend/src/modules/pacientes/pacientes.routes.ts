import { Router } from 'express';
import { z } from 'zod';
import { exigirPapel } from '../../shared/auth/sessao.js';
import { cpfValido, somenteDigitos } from '../../shared/cpf.js';
import { prisma } from '../../shared/database/prisma.js';
import { decimalParaTexto } from '../../shared/decimal.js';
import { AppError } from '../../shared/errors/app-error.js';
import { ConflictError } from '../../shared/errors/conflict-error.js';
import { NotFoundError } from '../../shared/errors/not-found-error.js';
import { lojaAtual } from '../../shared/loja-atual.js';
import { readValidated, validate } from '../../shared/middlewares/validate.js';
import { idSchema, paginacaoSchema, requisicao } from '../../shared/schemas.js';
import { daColunaData, dataValida, hojeEmBrasilia, paraColunaData } from '../../shared/tempo.js';
import { atendimentoParaFarmacia } from '../atendimentos/atendimentos.service.js';
import { combinaComBusca, MENSAGENS_BALCAO } from './pacientes.regras.js';

const listarRequest = requisicao({
  query: paginacaoSchema.extend({ busca: z.string().max(100).default('') }).strict(),
});
const criarRequest = requisicao({
  body: z
    .object({
      nome: z.string().trim().max(120),
      cpf: z.string().max(20).transform(somenteDigitos),
      nascimento: z.string().max(10),
      celular: z
        .string()
        .max(20)
        .nullish()
        .transform((v) => (v ? somenteDigitos(v) : '')),
      cronico: z.boolean().default(false),
    })
    .strict(),
});
const fichaRequest = requisicao({ params: idSchema });

const invalido = (mensagem: string) => new AppError(mensagem, 422, 'DADOS_INVALIDOS');

type PacienteBanco = NonNullable<Awaited<ReturnType<typeof prisma.paciente.findFirst>>>;

const resumo = (p: PacienteBanco) => ({
  id: p.id,
  nome: p.nome,
  cpf: p.cpf,
  nascimento: daColunaData(p.nascimento),
  celular: p.celular,
  cronico: p.cronico,
  temConta: p.usuarioId !== null,
});

/** `/farmacia/pacientes` — busca, cadastro de balcão e ficha (§3.4–3.6). */
export const pacientesRouter = () => {
  const router = Router();
  router.use(exigirPapel('farmaceutico'));

  router.get('/', validate(listarRequest), async (_req, res) => {
    const { query } = readValidated<z.infer<typeof listarRequest>>(res);
    const loja = await lojaAtual();
    // Uma loja tem poucos pacientes: filtra sem acento aqui, como o Lovable fazia na tela.
    const todos = await prisma.paciente.findMany({
      where: { lojaId: loja.id, deletedAt: null },
      orderBy: { nome: 'asc' },
    });
    const filtrados = todos.filter((p) => combinaComBusca(p, query.busca));
    const inicio = (query.page - 1) * query.pageSize;
    res.json({
      data: filtrados.slice(inicio, inicio + query.pageSize).map(resumo),
      meta: { page: query.page, pageSize: query.pageSize, total: filtrados.length },
    });
  });

  router.post('/', validate(criarRequest), async (_req, res) => {
    const { body } = readValidated<z.infer<typeof criarRequest>>(res);
    if (body.nome.length < 3) throw invalido(MENSAGENS_BALCAO.nome);
    if (!cpfValido(body.cpf)) throw invalido(MENSAGENS_BALCAO.cpf);
    if (!dataValida(body.nascimento) || body.nascimento > hojeEmBrasilia()) {
      throw invalido(MENSAGENS_BALCAO.nascimento);
    }
    if (body.celular && body.celular.length < 10) throw invalido(MENSAGENS_BALCAO.celular);

    const loja = await lojaAtual();
    const repetido = await prisma.paciente.count({ where: { cpf: body.cpf, deletedAt: null } });
    if (repetido) throw new ConflictError(MENSAGENS_BALCAO.duplicado, 'CPF_DUPLICADO');

    try {
      const criado = await prisma.paciente.create({
        data: {
          lojaId: loja.id,
          nome: body.nome,
          cpf: body.cpf,
          nascimento: paraColunaData(body.nascimento),
          celular: body.celular || null,
          cronico: body.cronico,
        },
      });
      res.status(201).json(resumo(criado));
    } catch (erro) {
      if (erro instanceof Error && 'code' in erro && erro.code === 'P2002') {
        throw new ConflictError(MENSAGENS_BALCAO.duplicado, 'CPF_DUPLICADO');
      }
      throw erro;
    }
  });

  router.get('/:id', validate(fichaRequest), async (_req, res) => {
    const { params } = readValidated<z.infer<typeof fichaRequest>>(res);
    const paciente = await prisma.paciente.findFirst({ where: { id: params.id, deletedAt: null } });
    if (!paciente) throw new NotFoundError('Paciente não encontrado.');

    const hoje = hojeEmBrasilia();
    const [proximos, atendimentos] = await Promise.all([
      prisma.agendamento.findMany({
        where: {
          pacienteId: paciente.id,
          status: 'agendado',
          data: { gte: paraColunaData(hoje) },
          deletedAt: null,
        },
        include: { exame: { select: { id: true, nome: true } } },
        orderBy: [{ data: 'asc' }, { hora: 'asc' }],
      }),
      prisma.atendimento.findMany({
        where: { pacienteId: paciente.id, deletedAt: null },
        include: { exame: true, paciente: true, farmaceutico: { select: { nome: true } } },
        orderBy: { realizadoEm: 'desc' },
      }),
    ]);

    // Séries do gráfico de evolução: uma por exame, em ordem de data (§3.6).
    const series = new Map<
      string,
      {
        exame: { id: string; nome: string; unidade: string };
        pontos: { realizadoEm: string; valor: string }[];
      }
    >();
    for (const a of [...atendimentos].reverse()) {
      const serie = series.get(a.exameId) ?? {
        exame: { id: a.exame.id, nome: a.exame.nome, unidade: a.exame.unidade },
        pontos: [],
      };
      serie.pontos.push({
        realizadoEm: a.realizadoEm.toISOString(),
        valor: decimalParaTexto(a.valorResultado, a.exame.casasDecimais),
      });
      series.set(a.exameId, serie);
    }

    res.json({
      paciente: resumo(paciente),
      proximosAgendamentos: proximos.map((a) => ({
        id: a.id,
        data: daColunaData(a.data),
        hora: a.hora,
        status: a.status,
        exame: a.exame,
      })),
      atendimentos: atendimentos.map(atendimentoParaFarmacia),
      series: [...series.values()],
    });
  });

  return router;
};
