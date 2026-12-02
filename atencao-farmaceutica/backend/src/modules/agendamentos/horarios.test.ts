import { describe, expect, it } from 'vitest';
import { diasDaJanela, GRADE_HORARIOS, horarioPermitido, horariosLivres } from './horarios.js';

// Quarta-feira, 02/12/2026, 10:15 em Brasília.
const relogio = { hoje: '2026-12-02', hora: '10:15' };

describe('regras de horário do paciente', () => {
  it('deve ter 20 horários de 08:00 a 17:30', () => {
    expect(GRADE_HORARIOS).toHaveLength(20);
    expect(GRADE_HORARIOS[0]).toBe('08:00');
    expect(GRADE_HORARIOS.at(-1)).toBe('17:30');
  });

  it('deve oferecer hoje até 14 dias à frente, sem domingos', () => {
    const dias = diasDaJanela('2026-12-02');
    expect(dias[0]).toBe('2026-12-02');
    expect(dias.at(-1)).toBe('2026-12-16');
    expect(dias).not.toContain('2026-12-06');
    expect(dias).not.toContain('2026-12-13');
    expect(dias).toHaveLength(13);
  });

  it('deve recusar passado, além de 14 dias, domingo e fora da grade', () => {
    expect(horarioPermitido('2026-12-02', '10:00', relogio)).toBe(false); // já passou
    expect(horarioPermitido('2026-12-02', '10:30', relogio)).toBe(true);
    expect(horarioPermitido('2026-12-01', '10:30', relogio)).toBe(false); // ontem
    expect(horarioPermitido('2026-12-17', '10:30', relogio)).toBe(false); // 15 dias
    expect(horarioPermitido('2026-12-06', '10:30', relogio)).toBe(false); // domingo
    expect(horarioPermitido('2026-12-03', '10:15', relogio)).toBe(false); // fora da grade
    expect(horarioPermitido('2026-12-03', '18:00', relogio)).toBe(false);
  });

  it('deve listar só horários livres e futuros', () => {
    const livres = horariosLivres('2026-12-02', new Set(['11:00', '16:30']), relogio);
    expect(livres[0]).toBe('10:30');
    expect(livres).not.toContain('11:00');
    expect(livres).not.toContain('16:30');
    expect(livres).toHaveLength(13);
  });

  it('deve responder vazio fora da janela', () => {
    expect(horariosLivres('2026-12-06', new Set(), relogio)).toEqual([]);
  });
});
