import { describe, expect, it } from 'vitest';
import {
  dataValida,
  diaDaSemana,
  hojeEmBrasilia,
  horaEmBrasilia,
  inicioDoDia,
  somarDias,
} from './tempo.js';

describe('tempo em Brasília', () => {
  it('deve considerar o dia de Brasília mesmo quando em UTC já é amanhã', () => {
    const agora = new Date('2026-12-03T01:30:00Z'); // 22:30 de 02/12 em Brasília
    expect(hojeEmBrasilia(agora)).toBe('2026-12-02');
    expect(horaEmBrasilia(agora)).toBe('22:30');
  });

  it('deve saber o dia da semana', () => {
    expect(diaDaSemana('2026-12-06')).toBe(0); // domingo
    expect(diaDaSemana('2026-12-02')).toBe(3); // quarta
  });

  it('deve somar dias atravessando o mês', () => {
    expect(somarDias('2026-12-30', 3)).toBe('2027-01-02');
    expect(somarDias('2026-12-02', -2)).toBe('2026-11-30');
  });

  it('deve calcular o início do dia em Brasília', () => {
    expect(inicioDoDia('2026-12-02').toISOString()).toBe('2026-12-02T03:00:00.000Z');
  });

  it('deve validar data do calendário', () => {
    expect(dataValida('2026-02-30')).toBe(false);
    expect(dataValida('2026-02-28')).toBe(true);
    expect(dataValida('28/02/2026')).toBe(false);
  });
});
