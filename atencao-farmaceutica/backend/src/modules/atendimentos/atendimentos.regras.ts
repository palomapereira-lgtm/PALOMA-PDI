import { Prisma } from '../../generated/prisma/client.js';

/** Textos do formulário de resultado (referencia/LOVABLE.md §3.7). */
export const MENSAGENS = {
  exame: 'Escolha o exame.',
  resultado: 'Informe o resultado.',
  dataFutura: 'A data e hora não podem ser no futuro.',
  valor: 'Informe um valor igual ou maior que zero.',
  observacao: 'A observação pode ter no máximo 500 caracteres.',
} as const;

export type ExameDaRegra = {
  unidade: string;
  casasDecimais: number;
  faixaMin: Prisma.Decimal;
  faixaMax: Prisma.Decimal;
};

const formatarBr = (valor: Prisma.Decimal, casas: number) => valor.toFixed(casas).replace('.', ',');

export const mensagemFaixa = (exame: ExameDaRegra) =>
  `O resultado deve estar entre ${formatarBr(exame.faixaMin, exame.casasDecimais)} e ${formatarBr(
    exame.faixaMax,
    exame.casasDecimais,
  )} ${exame.unidade}.`;

export type EntradaResultado = {
  valorResultado: string;
  realizadoEm: Date;
  valorCobrado: string;
  observacao?: string | null;
};

export type ResultadoValidado =
  | {
      ok: true;
      valorResultado: Prisma.Decimal;
      valorCobrado: Prisma.Decimal;
      observacao: string | null;
    }
  | { ok: false; mensagem: string };

const decimal = (texto: string): Prisma.Decimal | null => {
  if (!/^\d+([.,]\d+)?$/.test(texto.trim())) return null;
  return new Prisma.Decimal(texto.trim().replace(',', '.'));
};

/**
 * Regras do resultado (FR-012): faixa do exame só contra erro de digitação,
 * arredondado às casas do exame; data não futura; valor ≥ 0; observação ≤ 500.
 */
export const validarResultado = (
  entrada: EntradaResultado,
  exame: ExameDaRegra,
  agora: Date,
): ResultadoValidado => {
  const valor = decimal(entrada.valorResultado);
  if (!valor) return { ok: false, mensagem: MENSAGENS.resultado };

  const arredondado = valor.toDecimalPlaces(exame.casasDecimais, Prisma.Decimal.ROUND_HALF_UP);
  if (arredondado.lessThan(exame.faixaMin) || arredondado.greaterThan(exame.faixaMax)) {
    return { ok: false, mensagem: mensagemFaixa(exame) };
  }

  if (Number.isNaN(entrada.realizadoEm.getTime()) || entrada.realizadoEm > agora) {
    return { ok: false, mensagem: MENSAGENS.dataFutura };
  }

  const cobrado = decimal(entrada.valorCobrado);
  if (!cobrado) return { ok: false, mensagem: MENSAGENS.valor };

  const observacao = entrada.observacao?.trim() || null;
  if (observacao && observacao.length > 500) return { ok: false, mensagem: MENSAGENS.observacao };

  return {
    ok: true,
    valorResultado: arredondado,
    valorCobrado: cobrado.toDecimalPlaces(2, Prisma.Decimal.ROUND_HALF_UP),
    observacao,
  };
};
