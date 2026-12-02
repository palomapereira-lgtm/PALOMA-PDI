import { describe, expect, it } from 'vitest';
import { combinaComBusca } from './pacientes.regras.js';

const jose = { nome: 'José Carlos Lima', cpf: '11144477735' };

describe('busca de pacientes', () => {
  it('deve achar pelo nome ignorando acento e maiúsculas', () => {
    expect(combinaComBusca(jose, 'jose')).toBe(true);
    expect(combinaComBusca(jose, 'CARLOS')).toBe(true);
    expect(combinaComBusca(jose, 'maria')).toBe(false);
  });

  it('deve achar pelos dígitos do CPF, com ou sem máscara', () => {
    expect(combinaComBusca(jose, '111.444')).toBe(true);
    expect(combinaComBusca(jose, '77735')).toBe(true);
    expect(combinaComBusca(jose, '999')).toBe(false);
  });

  it('busca vazia mostra todos', () => {
    expect(combinaComBusca(jose, '  ')).toBe(true);
  });
});
