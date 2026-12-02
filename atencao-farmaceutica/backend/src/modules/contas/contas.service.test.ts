import { describe, expect, it, vi } from 'vitest';
import type { CriarContaInput } from './contas.schemas.js';
import {
  makeContasService,
  MENSAGENS,
  type ContasRepository,
  type PacienteExistente,
} from './contas.service.js';

const entrada = (mudancas: Partial<CriarContaInput> = {}): CriarContaInput => ({
  nome: 'Carla Mendes',
  cpf: '52998224725',
  nascimento: '1990-05-10',
  celular: '11987650009',
  senha: 'segredo1',
  codigo: 'super-1234',
  ...mudancas,
});

const montar = (opcoes: { existente?: PacienteExistente | null; usuarioComCpf?: boolean } = {}) => {
  const repo: ContasRepository = {
    lojaParaCadastro: vi.fn(async () => ({ id: 'loja-1', codigoCadastro: 'SUPER-1234' })),
    pacientePorCpf: vi.fn(async () => opcoes.existente ?? null),
    usuarioComCpf: vi.fn(async () => opcoes.usuarioComCpf ?? false),
    criarConta: vi.fn(async () => ({ usuarioId: 'usuario-1' })),
  };
  return { repo, service: makeContasService(repo, () => '2026-12-02') };
};

describe('criar conta do paciente', () => {
  it('deve criar a conta quando tudo confere (código sem diferença de maiúsculas e espaços)', async () => {
    const { repo, service } = montar();

    await expect(service.criar(entrada({ codigo: ' super - 1234 ' }))).resolves.toEqual({
      usuarioId: 'usuario-1',
    });
    expect(repo.criarConta).toHaveBeenCalledWith(
      expect.objectContaining({ lojaId: 'loja-1', cpf: '52998224725', pacienteExistente: null }),
    );
  });

  it.each([
    [{ nome: 'Al' }, MENSAGENS.nome],
    [{ cpf: '52998224700' }, MENSAGENS.cpf],
    [{ celular: '1198765000' }, MENSAGENS.celular],
    [{ senha: '12345' }, MENSAGENS.senha],
    [{ codigo: '  ' }, MENSAGENS.codigoVazio],
    [{ codigo: 'OUTRO' }, MENSAGENS.codigo],
    [{ nascimento: '2030-01-01' }, MENSAGENS.nascimento],
  ])('deve recusar %o com a mensagem certa', async (mudanca, mensagem) => {
    const { repo, service } = montar();

    await expect(service.criar(entrada(mudanca))).rejects.toMatchObject({ message: mensagem });
    expect(repo.criarConta).not.toHaveBeenCalled();
  });

  it('deve ligar ao cadastro de balcão quando a data de nascimento confere', async () => {
    const existente = { id: 'pac-1', nascimento: '1990-05-10', celular: null, temConta: false };
    const { repo, service } = montar({ existente });

    await service.criar(entrada());
    expect(repo.criarConta).toHaveBeenCalledWith(
      expect.objectContaining({ pacienteExistente: existente }),
    );
  });

  it('deve recusar quando a data de nascimento não confere com o balcão', async () => {
    const existente = { id: 'pac-1', nascimento: '1991-01-01', celular: null, temConta: false };
    const { service } = montar({ existente });

    await expect(service.criar(entrada())).rejects.toMatchObject({
      message: MENSAGENS.nascimentoNaoConfere,
      statusCode: 422,
    });
  });

  it('deve recusar CPF que já tem conta', async () => {
    const existente = { id: 'pac-1', nascimento: '1990-05-10', celular: null, temConta: true };
    const { service } = montar({ existente });

    await expect(service.criar(entrada())).rejects.toMatchObject({
      message: MENSAGENS.jaTemConta,
      statusCode: 409,
    });
  });
});
