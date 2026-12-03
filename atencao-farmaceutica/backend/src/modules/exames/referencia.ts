import { Prisma } from '../../generated/prisma/client.js';

export type Indicacao = 'abaixo' | 'dentro' | 'acima';

type DecimalLike = Prisma.Decimal | string | number;

/**
 * Compara o resultado com a faixa de referência do exame (spec 002, FR-005).
 * Só comparação numérica, sem interpretação clínica. Valor igual ao limite = "dentro".
 * Sem referência cadastrada → null (a tela mostra o resultado sem indicação).
 */
export const compararComReferencia = (
  valor: DecimalLike,
  min: DecimalLike | null,
  max: DecimalLike | null,
): Indicacao | null => {
  if (min === null || max === null) return null;
  const v = new Prisma.Decimal(valor);
  if (v.lessThan(min)) return 'abaixo';
  if (v.greaterThan(max)) return 'acima';
  return 'dentro';
};

/** Referência do exame como a API devolve (texto com as casas decimais do exame). */
export const referenciaParaResposta = (exame: {
  referenciaMin: Prisma.Decimal | null;
  referenciaMax: Prisma.Decimal | null;
  referenciaNota: string | null;
  casasDecimais: number;
}) =>
  exame.referenciaMin && exame.referenciaMax
    ? {
        min: exame.referenciaMin.toFixed(exame.casasDecimais),
        max: exame.referenciaMax.toFixed(exame.casasDecimais),
        nota: exame.referenciaNota,
      }
    : null;
