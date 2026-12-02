import { cpfValido } from '../../shared/cpf.js';
import { AppError } from '../../shared/errors/app-error.js';
import { ConflictError } from '../../shared/errors/conflict-error.js';
import { dataValida, hojeEmBrasilia } from '../../shared/tempo.js';
import type { CriarContaInput } from './contas.schemas.js';

export const MENSAGENS = {
  nome: 'Informe seu nome completo.',
  cpf: 'CPF inválido.',
  nascimento: 'Informe sua data de nascimento.',
  celular: 'Celular inválido.',
  senha: 'A senha precisa ter pelo menos 6 caracteres.',
  senhaLonga: 'A senha pode ter no máximo 72 caracteres.',
  codigoVazio: 'Informe o código de cadastro da farmácia.',
  codigo: 'Código de cadastro inválido. Peça o código na farmácia.',
  jaTemConta: 'Este CPF já tem conta. Entre com sua senha.',
  nascimentoNaoConfere: 'A data de nascimento não confere com o cadastro da farmácia.',
} as const;

export type PacienteExistente = {
  id: string;
  nascimento: string;
  celular: string | null;
  temConta: boolean;
};

export type ContasRepository = {
  lojaParaCadastro: () => Promise<{ id: string; codigoCadastro: string | null }>;
  pacientePorCpf: (cpf: string) => Promise<PacienteExistente | null>;
  usuarioComCpf: (cpf: string) => Promise<boolean>;
  /** Cria usuário + paciente (ou liga ao existente) numa transação: tudo ou nada. */
  criarConta: (dados: {
    lojaId: string;
    nome: string;
    cpf: string;
    nascimento: string;
    celular: string;
    senha: string;
    pacienteExistente: PacienteExistente | null;
  }) => Promise<{ usuarioId: string }>;
};

const invalido = (mensagem: string, code = 'DADOS_INVALIDOS') => new AppError(mensagem, 422, code);

const normalizarCodigo = (codigo: string) => codigo.replace(/\s+/g, '').toUpperCase();

export const makeContasService = (repo: ContasRepository, hoje = () => hojeEmBrasilia()) => ({
  async criar(input: CriarContaInput) {
    if (input.nome.length < 3) throw invalido(MENSAGENS.nome);
    if (!cpfValido(input.cpf)) throw invalido(MENSAGENS.cpf, 'CPF_INVALIDO');
    if (!dataValida(input.nascimento) || input.nascimento > hoje()) {
      throw invalido(MENSAGENS.nascimento);
    }
    if (input.celular.length !== 11) throw invalido(MENSAGENS.celular);
    if (input.senha.length < 6) throw invalido(MENSAGENS.senha);
    if (input.senha.length > 72) throw invalido(MENSAGENS.senhaLonga);
    if (normalizarCodigo(input.codigo) === '') throw invalido(MENSAGENS.codigoVazio);

    const loja = await repo.lojaParaCadastro();
    if (
      !loja.codigoCadastro ||
      normalizarCodigo(loja.codigoCadastro) !== normalizarCodigo(input.codigo)
    ) {
      throw invalido(MENSAGENS.codigo, 'CODIGO_INVALIDO');
    }

    const existente = await repo.pacientePorCpf(input.cpf);
    if (existente?.temConta || (await repo.usuarioComCpf(input.cpf))) {
      throw new ConflictError(MENSAGENS.jaTemConta, 'CPF_JA_TEM_CONTA');
    }
    if (existente && existente.nascimento !== input.nascimento) {
      throw invalido(MENSAGENS.nascimentoNaoConfere, 'NASCIMENTO_NAO_CONFERE');
    }

    return repo.criarConta({
      lojaId: loja.id,
      nome: input.nome,
      cpf: input.cpf,
      nascimento: input.nascimento,
      celular: input.celular,
      senha: input.senha,
      pacienteExistente: existente,
    });
  },
});
