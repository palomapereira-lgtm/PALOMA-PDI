import { describe, expect, it } from 'vitest';
import { Prisma } from '../../generated/prisma/client.js';
import { compararComReferencia, referenciaParaResposta } from './referencia.js';

describe('referência do exame', () => {
  it('deve dizer abaixo, dentro ou acima', () => {
    expect(compararComReferencia('0.39', '0.40', '4.50')).toBe('abaixo');
    expect(compararComReferencia('2.90', '0.40', '4.50')).toBe('dentro');
    expect(compararComReferencia('6.80', '0.40', '4.50')).toBe('acima');
  });

  it('deve contar os limites como dentro', () => {
    expect(compararComReferencia('0.40', '0.40', '4.50')).toBe('dentro');
    expect(compararComReferencia('4.50', '0.40', '4.50')).toBe('dentro');
  });

  it('deve responder null sem referência', () => {
    expect(compararComReferencia('2', null, null)).toBeNull();
  });

  it('deve formatar a referência com as casas do exame', () => {
    expect(
      referenciaParaResposta({
        referenciaMin: new Prisma.Decimal('30'),
        referenciaMax: new Prisma.Decimal('100'),
        referenciaNota: 'Grupos de risco',
        casasDecimais: 1,
      }),
    ).toEqual({ min: '30.0', max: '100.0', nota: 'Grupos de risco' });
    expect(
      referenciaParaResposta({
        referenciaMin: null,
        referenciaMax: null,
        referenciaNota: null,
        casasDecimais: 2,
      }),
    ).toBeNull();
  });
});
