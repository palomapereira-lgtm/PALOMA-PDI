import { prisma } from '../../shared/database/prisma.js';
import { decimalParaTexto } from '../../shared/decimal.js';
import { referenciaParaResposta } from './referencia.js';

type ExameBanco = NonNullable<Awaited<ReturnType<typeof prisma.exame.findFirst>>>;

export const exameParaResposta = (e: ExameBanco) => ({
  id: e.id,
  nome: e.nome,
  categoria: e.categoria,
  descricao: e.descricao,
  unidade: e.unidade,
  casasDecimais: e.casasDecimais,
  faixaMin: decimalParaTexto(e.faixaMin, e.casasDecimais),
  faixaMax: decimalParaTexto(e.faixaMax, e.casasDecimais),
  precoPadrao: decimalParaTexto(e.precoPadrao),
  referencia: referenciaParaResposta(e),
  seloPreparo: e.seloPreparo,
  orientacao: e.orientacao,
  ativo: e.ativo,
});

export const examesService = {
  async listar(incluirInativos: boolean) {
    const exames = await prisma.exame.findMany({
      where: { deletedAt: null, ...(incluirInativos ? {} : { ativo: true }) },
      orderBy: { nome: 'asc' },
    });
    return exames.map(exameParaResposta);
  },

  async buscarAtivo(id: string) {
    return prisma.exame.findFirst({ where: { id, ativo: true, deletedAt: null } });
  },
};
