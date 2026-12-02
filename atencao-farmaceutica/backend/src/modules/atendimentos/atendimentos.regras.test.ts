import { describe, expect, it } from 'vitest';
import { Prisma } from '../../generated/prisma/client.js';
import { MENSAGENS, validarResultado } from './atendimentos.regras.js';

const tsh = {
  unidade: 'mUI/L',
  casasDecimais: 2,
  faixaMin: new Prisma.Decimal('0.01'),
  faixaMax: new Prisma.Decimal('100'),
};
const agora = new Date('2026-12-02T15:00:00Z');
const base = {
  valorResultado: '2,9',
  realizadoEm: new Date('2026-12-02T14:00:00Z'),
  valorCobrado: '40',
};

describe('regras do resultado', () => {
  it('deve aceitar vírgula e arredondar às casas do exame', () => {
    const r = validarResultado({ ...base, valorResultado: '2,905' }, tsh, agora);
    expect(r).toMatchObject({ ok: true });
    if (r.ok) {
      expect(r.valorResultado.toFixed(2)).toBe('2.91');
      expect(r.valorCobrado.toFixed(2)).toBe('40.00');
      expect(r.observacao).toBeNull();
    }
  });

  it('deve recusar fora da faixa com a mensagem do Lovable', () => {
    expect(validarResultado({ ...base, valorResultado: '100,01' }, tsh, agora)).toEqual({
      ok: false,
      mensagem: 'O resultado deve estar entre 0,01 e 100,00 mUI/L.',
    });
    expect(validarResultado({ ...base, valorResultado: '0' }, tsh, agora)).toMatchObject({
      ok: false,
    });
  });

  it('deve recusar resultado vazio ou com letras', () => {
    expect(validarResultado({ ...base, valorResultado: '' }, tsh, agora)).toEqual({
      ok: false,
      mensagem: MENSAGENS.resultado,
    });
    expect(validarResultado({ ...base, valorResultado: '2a' }, tsh, agora)).toEqual({
      ok: false,
      mensagem: MENSAGENS.resultado,
    });
  });

  it('deve recusar data no futuro', () => {
    const futuro = new Date('2026-12-02T15:01:00Z');
    expect(validarResultado({ ...base, realizadoEm: futuro }, tsh, agora)).toEqual({
      ok: false,
      mensagem: MENSAGENS.dataFutura,
    });
  });

  it('deve recusar valor cobrado negativo ou inválido e observação longa', () => {
    expect(validarResultado({ ...base, valorCobrado: '-1' }, tsh, agora)).toEqual({
      ok: false,
      mensagem: MENSAGENS.valor,
    });
    expect(validarResultado({ ...base, observacao: 'x'.repeat(501) }, tsh, agora)).toEqual({
      ok: false,
      mensagem: MENSAGENS.observacao,
    });
  });
});
