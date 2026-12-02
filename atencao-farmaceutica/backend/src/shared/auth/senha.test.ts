import { describe, expect, it } from 'vitest';
import { conferirSenha, gerarHashSenha } from './senha.js';

describe('senha', () => {
  it('deve conferir a senha certa e recusar a errada', async () => {
    const hash = await gerarHashSenha('segredo123');

    expect(hash).not.toContain('segredo123');
    expect(await conferirSenha('segredo123', hash)).toBe(true);
    expect(await conferirSenha('segredo124', hash)).toBe(false);
  });

  it('deve gerar hashes diferentes para a mesma senha (sal)', async () => {
    expect(await gerarHashSenha('abc123')).not.toBe(await gerarHashSenha('abc123'));
  });

  it('deve recusar hash em formato desconhecido', async () => {
    expect(await conferirSenha('abc123', 'texto-qualquer')).toBe(false);
  });
});
