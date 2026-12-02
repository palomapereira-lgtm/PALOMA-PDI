import { describe, expect, it } from 'vitest';
import { cpfValido, mascararCpf, somenteDigitos } from './cpf.js';

describe('cpf', () => {
  it('deve aceitar CPF válido com e sem máscara', () => {
    expect(cpfValido('123.456.789-09')).toBe(true);
    expect(cpfValido('52998224725')).toBe(true);
  });

  it('deve recusar dígito verificador errado, tamanho errado e repetidos', () => {
    expect(cpfValido('123.456.789-00')).toBe(false);
    expect(cpfValido('1234567890')).toBe(false);
    expect(cpfValido('111.111.111-11')).toBe(false);
  });

  it('deve mascarar mostrando só os dígitos 4 a 9', () => {
    expect(mascararCpf('12345678909')).toBe('***.456.789-**');
  });

  it('deve tirar a máscara', () => {
    expect(somenteDigitos('(11) 98765-0001')).toBe('11987650001');
  });
});
