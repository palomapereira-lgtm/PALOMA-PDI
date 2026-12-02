import { describe, expect, it } from 'vitest';
import { calcularPainel, inicioDoPeriodo } from './painel.calculo.js';

const relogio = { hoje: '2026-12-02', hora: '12:00' };

describe('painel', () => {
  it('deve calcular o início de cada período', () => {
    expect(inicioDoPeriodo('hoje', '2026-12-02')).toBe('2026-12-02');
    expect(inicioDoPeriodo('7dias', '2026-12-02')).toBe('2026-11-26');
    expect(inicioDoPeriodo('30dias', '2026-12-02')).toBe('2026-11-03');
    expect(inicioDoPeriodo('mes', '2026-12-02')).toBe('2026-12-01');
  });

  it('deve somar faturamento, ticket médio e pacientes distintos', () => {
    const p = calcularPainel(
      '7dias',
      relogio,
      [
        { dia: '2026-12-02', pacienteId: 'a', valorCobrado: 40 },
        { dia: '2026-11-30', pacienteId: 'a', valorCobrado: 40 },
        { dia: '2026-11-27', pacienteId: 'b', valorCobrado: 25 },
        { dia: '2026-11-20', pacienteId: 'c', valorCobrado: 40 }, // fora do período
      ],
      [],
    );
    expect(p.examesRealizados).toBe(3);
    expect(p.faturamento).toBe('105.00');
    expect(p.ticketMedio).toBe('35.00');
    expect(p.pacientesAtendidos).toBe(2);
    expect(p.grafico.agrupamento).toBe('dia');
    expect(p.grafico.barras).toHaveLength(7);
    expect(p.grafico.barras.at(-1)).toEqual({ inicio: '2026-12-02', exames: 1 });
  });

  it('deve calcular comparecimento só com agendamentos já passados e sem cancelados', () => {
    const p = calcularPainel(
      'hoje',
      relogio,
      [],
      [
        { data: '2026-12-02', hora: '08:00', status: 'realizado' },
        { data: '2026-12-02', hora: '10:00', status: 'nao_compareceu' },
        { data: '2026-12-02', hora: '11:00', status: 'cancelado' },
        { data: '2026-12-02', hora: '14:00', status: 'agendado' }, // ainda não passou
      ],
    );
    expect(p.agendamentos).toBe(3);
    expect(p.comparecimento).toBe(50);
  });

  it('deve mostrar "—" (null) sem base e ticket zero sem exames', () => {
    const p = calcularPainel('hoje', relogio, [], []);
    expect(p.comparecimento).toBeNull();
    expect(p.ticketMedio).toBe('0.00');
  });

  it('deve agrupar 30 dias em blocos de 7 dias a partir do início', () => {
    const p = calcularPainel(
      '30dias',
      relogio,
      [{ dia: '2026-11-03', pacienteId: 'a', valorCobrado: 40 }],
      [],
    );
    expect(p.grafico.agrupamento).toBe('semana');
    expect(p.grafico.barras.map((b) => b.inicio)).toEqual([
      '2026-11-03',
      '2026-11-10',
      '2026-11-17',
      '2026-11-24',
      '2026-12-01',
    ]);
    expect(p.grafico.barras[0]?.exames).toBe(1);
  });
});
