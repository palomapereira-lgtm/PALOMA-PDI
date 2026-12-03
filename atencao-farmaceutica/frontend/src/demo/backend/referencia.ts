// Adaptação de backend/src/modules/exames/referencia.ts para o modo demonstração.
// Mesma regra; a diferença é usar número comum no lugar do Prisma.Decimal.

export type Indicacao = 'abaixo' | 'dentro' | 'acima';

/**
 * Compara o resultado com a faixa de referência do exame (spec 002, FR-005).
 * Só comparação numérica, sem interpretação clínica. Valor igual ao limite = "dentro".
 * Sem referência cadastrada → null (a tela mostra o resultado sem indicação).
 */
export const compararComReferencia = (
  valor: number,
  min: number | null,
  max: number | null,
): Indicacao | null => {
  if (min === null || max === null) return null;
  if (valor < min) return 'abaixo';
  if (valor > max) return 'acima';
  return 'dentro';
};

/** Referência do exame como a API devolve (texto com as casas decimais do exame). */
export const referenciaParaResposta = (exame: {
  referenciaMin: number | null;
  referenciaMax: number | null;
  referenciaNota: string | null;
  casasDecimais: number;
}) =>
  exame.referenciaMin !== null && exame.referenciaMax !== null
    ? {
        min: exame.referenciaMin.toFixed(exame.casasDecimais),
        max: exame.referenciaMax.toFixed(exame.casasDecimais),
        nota: exame.referenciaNota,
      }
    : null;
