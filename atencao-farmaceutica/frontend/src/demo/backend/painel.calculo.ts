// Cópia fiel de backend/src/modules/painel/painel.calculo.ts (modo demonstração: o navegador não enxerga a pasta backend/).
// Ao mudar a regra lá, copie de novo para cá.
import { somarDias } from './tempo';

export type Periodo = 'hoje' | '7dias' | '30dias' | 'mes';

export type AtendimentoDoPainel = { dia: string; pacienteId: string; valorCobrado: number };
export type AgendamentoDoPainel = { data: string; hora: string; status: string };

export type Painel = {
  periodo: Periodo;
  de: string;
  ate: string;
  examesRealizados: number;
  faturamento: string;
  ticketMedio: string;
  pacientesAtendidos: number;
  agendamentos: number;
  /** Porcentagem inteira, ou null quando não há base ("—"). */
  comparecimento: number | null;
  grafico: { agrupamento: 'dia' | 'semana'; barras: { inicio: string; exames: number }[] };
};

/** Primeiro dia do período (§3.8). */
export const inicioDoPeriodo = (periodo: Periodo, hoje: string): string => {
  switch (periodo) {
    case 'hoje':
      return hoje;
    case '7dias':
      return somarDias(hoje, -6);
    case '30dias':
      return somarDias(hoje, -29);
    case 'mes':
      return `${hoje.slice(0, 8)}01`;
  }
};

const dinheiro = (valor: number) => (Math.round(valor * 100) / 100).toFixed(2);

/**
 * Indicadores do Painel, regras do Lovable (referencia/LOVABLE.md §3.8):
 * - comparecimento = realizados ÷ agendamentos não cancelados já passados
 *   (data antes de hoje, ou hoje com hora ≤ agora).
 * - gráfico por dia (Hoje, 7 dias) ou por blocos de 7 dias a partir do início (30 dias, Mês).
 */
export const calcularPainel = (
  periodo: Periodo,
  relogio: { hoje: string; hora: string },
  atendimentos: AtendimentoDoPainel[],
  agendamentos: AgendamentoDoPainel[],
): Painel => {
  const { hoje, hora } = relogio;
  const de = inicioDoPeriodo(periodo, hoje);
  const noPeriodo = atendimentos.filter((a) => a.dia >= de && a.dia <= hoje);

  const faturamento = noPeriodo.reduce((soma, a) => soma + a.valorCobrado, 0);
  const naoCancelados = agendamentos.filter(
    (a) => a.data >= de && a.data <= hoje && a.status !== 'cancelado',
  );
  const passados = naoCancelados.filter((a) => a.data < hoje || a.hora <= hora);
  const realizados = passados.filter((a) => a.status === 'realizado').length;

  const porDia = periodo === 'hoje' || periodo === '7dias';
  const barras: { inicio: string; exames: number }[] = [];
  for (let inicio = de; inicio <= hoje; inicio = somarDias(inicio, porDia ? 1 : 7)) {
    const fim = porDia ? inicio : somarDias(inicio, 6);
    barras.push({
      inicio,
      exames: noPeriodo.filter((a) => a.dia >= inicio && a.dia <= fim).length,
    });
  }

  return {
    periodo,
    de,
    ate: hoje,
    examesRealizados: noPeriodo.length,
    faturamento: dinheiro(faturamento),
    ticketMedio: dinheiro(noPeriodo.length ? faturamento / noPeriodo.length : 0),
    pacientesAtendidos: new Set(noPeriodo.map((a) => a.pacienteId)).size,
    agendamentos: naoCancelados.length,
    comparecimento: passados.length ? Math.round((realizados / passados.length) * 100) : null,
    grafico: { agrupamento: porDia ? 'dia' : 'semana', barras },
  };
};
