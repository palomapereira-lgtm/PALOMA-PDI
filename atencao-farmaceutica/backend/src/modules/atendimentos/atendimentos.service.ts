import { prisma } from '../../shared/database/prisma.js';
import { decimalParaTexto } from '../../shared/decimal.js';
import { AppError } from '../../shared/errors/app-error.js';
import { ConflictError } from '../../shared/errors/conflict-error.js';
import { NotFoundError } from '../../shared/errors/not-found-error.js';
import { mascararCpf } from '../../shared/cpf.js';
import { lojaAtual } from '../../shared/loja-atual.js';
import { daColunaData } from '../../shared/tempo.js';
import { compararComReferencia, referenciaParaResposta } from '../exames/referencia.js';
import { MENSAGENS, validarResultado } from './atendimentos.regras.js';

export type DadosAtendimento = {
  exameId: string;
  realizadoEm: Date;
  valorResultado: string;
  valorCobrado: string;
  observacao?: string | null;
};

const NAO_ENCONTRADO = 'Atendimento não encontrado.';
/** Farmacêutico responsável na Declaração: registro fictício, igual ao Lovable. */
const REGISTRO_FICTICIO = 'CRF-SP 00000 (fictício)';

const invalido = (mensagem: string) => new AppError(mensagem, 422, 'DADOS_INVALIDOS');

const ativo = { deletedAt: null } as const;

const exameValido = async (exameId: string, exameAtualId?: string) => {
  const exame = await prisma.exame.findFirst({ where: { id: exameId, ...ativo } });
  // Exames ativos, ou o exame que o atendimento já tinha (mesmo se inativo) — §3.7.
  if (!exame || (!exame.ativo && exame.id !== exameAtualId)) throw invalido(MENSAGENS.exame);
  return exame;
};

const validar = async (dados: DadosAtendimento, exameAtualId?: string) => {
  const exame = await exameValido(dados.exameId, exameAtualId);
  const r = validarResultado(dados, exame, new Date());
  if (!r.ok) throw invalido(r.mensagem);
  return { exame, ...r };
};

type AtendimentoCompleto = NonNullable<Awaited<ReturnType<typeof buscar>>>;

const buscar = (where: { id: string; pacienteId?: string }) =>
  prisma.atendimento.findFirst({
    where: { ...where, ...ativo },
    include: { exame: true, paciente: true, farmaceutico: { select: { nome: true } } },
  });

/** Resultado como o paciente vê: sem valor cobrado (spec História 3). */
export const resultadoParaPaciente = (a: AtendimentoCompleto) => ({
  id: a.id,
  realizadoEm: a.realizadoEm.toISOString(),
  valorResultado: decimalParaTexto(a.valorResultado, a.exame.casasDecimais),
  exame: {
    id: a.exame.id,
    nome: a.exame.nome,
    unidade: a.exame.unidade,
    casasDecimais: a.exame.casasDecimais,
  },
  // Spec 002: referência vigente do exame e a comparação (sem interpretação clínica).
  referencia: referenciaParaResposta(a.exame),
  indicacao: compararComReferencia(a.valorResultado, a.exame.referenciaMin, a.exame.referenciaMax),
});

/** Atendimento como o farmacêutico vê. */
export const atendimentoParaFarmacia = (a: AtendimentoCompleto) => ({
  ...resultadoParaPaciente(a),
  pacienteId: a.pacienteId,
  agendamentoId: a.agendamentoId,
  valorCobrado: decimalParaTexto(a.valorCobrado),
  observacao: a.observacao,
});

export const atendimentosService = {
  async registrar(
    farmaceuticoId: string,
    dados: DadosAtendimento & { pacienteId: string; agendamentoId?: string | null },
  ) {
    const paciente = await prisma.paciente.findFirst({ where: { id: dados.pacienteId, ...ativo } });
    if (!paciente) throw new NotFoundError('Paciente não encontrado.');

    let exameId = dados.exameId;
    if (dados.agendamentoId) {
      const agendamento = await prisma.agendamento.findFirst({
        where: { id: dados.agendamentoId, pacienteId: paciente.id, ...ativo },
      });
      if (!agendamento) throw new NotFoundError('Agendamento não encontrado.');
      if (agendamento.status !== 'agendado') {
        throw new ConflictError('Este agendamento já foi atualizado.', 'AGENDAMENTO_JA_ATUALIZADO');
      }
      exameId = agendamento.exameId; // exame travado no do agendamento (§3.7)
    }

    const v = await validar({ ...dados, exameId }, exameId);
    const loja = await lojaAtual();

    const criado = await prisma.$transaction(async (tx) => {
      if (dados.agendamentoId) {
        const mudou = await tx.agendamento.updateMany({
          where: { id: dados.agendamentoId, status: 'agendado', ...ativo },
          data: { status: 'realizado' },
        });
        if (mudou.count === 0) {
          throw new ConflictError(
            'Este agendamento já foi atualizado.',
            'AGENDAMENTO_JA_ATUALIZADO',
          );
        }
      }
      return tx.atendimento.create({
        data: {
          lojaId: loja.id,
          pacienteId: paciente.id,
          exameId: v.exame.id,
          agendamentoId: dados.agendamentoId ?? null,
          farmaceuticoId,
          valorResultado: v.valorResultado,
          realizadoEm: dados.realizadoEm,
          valorCobrado: v.valorCobrado,
          observacao: v.observacao,
        },
      });
    });
    return this.obter(criado.id);
  },

  async obter(id: string) {
    const a = await buscar({ id });
    if (!a) throw new NotFoundError(NAO_ENCONTRADO);
    return atendimentoParaFarmacia(a);
  },

  async editar(id: string, dados: DadosAtendimento) {
    const atual = await buscar({ id });
    if (!atual) throw new NotFoundError(NAO_ENCONTRADO);
    // Veio de agendamento: o exame continua o do agendamento.
    const exameId = atual.agendamentoId ? atual.exameId : dados.exameId;
    const v = await validar({ ...dados, exameId }, atual.exameId);
    await prisma.atendimento.update({
      where: { id },
      data: {
        exameId: v.exame.id,
        valorResultado: v.valorResultado,
        realizadoEm: dados.realizadoEm,
        valorCobrado: v.valorCobrado,
        observacao: v.observacao,
      },
    });
    return this.obter(id);
  },

  /** Exclusão lógica; o agendamento ligado volta para "agendado" (FR-013). */
  async excluir(id: string) {
    const atual = await buscar({ id });
    if (!atual) throw new NotFoundError(NAO_ENCONTRADO);
    await prisma.$transaction(async (tx) => {
      await tx.atendimento.update({ where: { id }, data: { deletedAt: new Date() } });
      if (atual.agendamentoId) {
        // O horário continua ocupado (índice inclui "realizado"), então não há conflito — R7.
        await tx.agendamento.updateMany({
          where: { id: atual.agendamentoId, status: 'realizado' },
          data: { status: 'agendado' },
        });
      }
    });
  },

  async doPaciente(pacienteId: string, limite?: number) {
    const lista = await prisma.atendimento.findMany({
      where: { pacienteId, ...ativo },
      include: { exame: true, paciente: true, farmaceutico: { select: { nome: true } } },
      orderBy: { realizadoEm: 'desc' },
      take: limite,
    });
    return lista;
  },

  /** Dados da Declaração de Serviço Farmacêutico (FR-019). `pacienteId` limita ao dono. */
  async comprovante(id: string, pacienteId?: string) {
    const a = await buscar(pacienteId ? { id, pacienteId } : { id });
    if (!a) throw new NotFoundError('Comprovante não encontrado.');
    const loja = await lojaAtual();
    return {
      loja: {
        bandeira: loja.bandeira.nome,
        logoUrl: loja.bandeira.logoArquivo ? `/marca/${loja.bandeira.logoArquivo}` : null,
        nome: loja.nome,
        endereco: `${loja.endereco} · ${loja.cidade}/${loja.uf}`,
      },
      paciente: {
        nome: a.paciente.nome,
        cpfMascarado: mascararCpf(a.paciente.cpf),
        nascimento: daColunaData(a.paciente.nascimento),
      },
      servico: {
        descricao: 'Exame de análises clínicas — triagem',
        exame: a.exame.nome,
        valorResultado: decimalParaTexto(a.valorResultado, a.exame.casasDecimais),
        unidade: a.exame.unidade,
        referencia: referenciaParaResposta(a.exame),
        indicacao: compararComReferencia(
          a.valorResultado,
          a.exame.referenciaMin,
          a.exame.referenciaMax,
        ),
        realizadoEm: a.realizadoEm.toISOString(),
        observacao: a.observacao,
      },
      farmaceutico: { nome: a.farmaceutico.nome, registro: REGISTRO_FICTICIO },
    };
  },
};
