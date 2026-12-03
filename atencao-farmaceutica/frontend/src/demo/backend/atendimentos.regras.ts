// Adaptação de backend/src/modules/atendimentos/atendimentos.regras.ts para o modo demonstração.
// Mesmas regras e mensagens; a diferença é usar número comum no lugar do Prisma.Decimal.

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
  faixaMin: number;
  faixaMax: number;
};

/** Arredonda "meio para cima" sem o erro de ponto flutuante (2.345 → 2.35). */
export const arredondar = (valor: number, casas: number): number =>
  Number(`${Math.round(Number(`${valor}e${casas}`))}e-${casas}`);

const formatarBr = (valor: number, casas: number) => valor.toFixed(casas).replace('.', ',');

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
  | { ok: true; valorResultado: number; valorCobrado: number; observacao: string | null }
  | { ok: false; mensagem: string };

const decimal = (texto: string): number | null => {
  if (!/^\d+([.,]\d+)?$/.test(texto.trim())) return null;
  return Number(texto.trim().replace(',', '.'));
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
  if (valor === null) return { ok: false, mensagem: MENSAGENS.resultado };

  const arredondado = arredondar(valor, exame.casasDecimais);
  if (arredondado < exame.faixaMin || arredondado > exame.faixaMax) {
    return { ok: false, mensagem: mensagemFaixa(exame) };
  }

  if (Number.isNaN(entrada.realizadoEm.getTime()) || entrada.realizadoEm > agora) {
    return { ok: false, mensagem: MENSAGENS.dataFutura };
  }

  const cobrado = decimal(entrada.valorCobrado);
  if (cobrado === null) return { ok: false, mensagem: MENSAGENS.valor };

  const observacao = entrada.observacao?.trim() || null;
  if (observacao && observacao.length > 500) return { ok: false, mensagem: MENSAGENS.observacao };

  return {
    ok: true,
    valorResultado: arredondado,
    valorCobrado: arredondar(cobrado, 2),
    observacao,
  };
};
