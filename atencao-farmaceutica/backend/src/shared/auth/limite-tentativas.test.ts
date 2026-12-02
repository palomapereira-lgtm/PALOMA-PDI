import { describe, expect, it } from 'vitest';
import { criarLimiteTentativas } from './limite-tentativas.js';

describe('limite de tentativas', () => {
  it('deve bloquear depois do máximo de falhas e liberar após a janela', () => {
    const limite = criarLimiteTentativas(3, 1000);
    limite.registrarFalha('cpf', 0);
    limite.registrarFalha('cpf', 10);
    expect(limite.bloqueado('cpf', 20)).toBe(false);

    limite.registrarFalha('cpf', 30);
    expect(limite.bloqueado('cpf', 40)).toBe(true);
    expect(limite.bloqueado('cpf', 2000)).toBe(false);
  });

  it('deve limpar depois de um login certo', () => {
    const limite = criarLimiteTentativas(1, 1000);
    limite.registrarFalha('x', 0);
    limite.limpar('x');
    expect(limite.bloqueado('x', 1)).toBe(false);
  });
});
