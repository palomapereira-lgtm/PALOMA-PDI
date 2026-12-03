/**
 * API falsa do modo demonstração: responde como backend/src/app.ts (mesmos caminhos,
 * códigos HTTP, formatos e mensagens), mas com os dados em memória de `dados.ts`.
 * A sessão também fica só em memória (sem cookie).
 */
import { MENSAGENS as MSG_RESULTADO, validarResultado } from './backend/atendimentos.regras';
import { compararComReferencia, referenciaParaResposta } from './backend/referencia';
import { cpfValido, mascararCpf, somenteDigitos } from './backend/cpf';
import { diasDaJanela, horarioPermitido, horariosLivres, type Relogio } from './backend/horarios';
import { criarLimiteTentativas } from './backend/limite-tentativas';
import { combinaComBusca, MENSAGENS_BALCAO } from './backend/pacientes.regras';
import { calcularPainel, inicioDoPeriodo, type Periodo } from './backend/painel.calculo';
import {
  dataValida,
  hojeEmBrasilia,
  horaEmBrasilia,
  inicioDoDia,
  somarDias,
} from './backend/tempo';
import {
  criarBanco,
  novoId,
  proximaOrdem,
  type Agendamento,
  type Atendimento,
  type Banco,
  type Exame,
  type Paciente,
  type Papel,
} from './dados';

// ---------------------------------------------------------------------------
// Erros (backend/src/shared/errors/*)

class ErroApi extends Error {
  constructor(
    readonly status: number,
    readonly code: string,
    message: string,
    readonly details: unknown[] = [],
  ) {
    super(message);
  }
}

type Problema = { path: string; message: string };

/** Igual ao ZodError tratado em to-error-response.ts. */
const erroValidacao = (problemas: Problema[]) =>
  new ErroApi(400, 'VALIDATION_ERROR', 'Dados inválidos', problemas);
const invalido = (mensagem: string, code = 'DADOS_INVALIDOS') => new ErroApi(422, code, mensagem);
const naoEncontrado = (mensagem: string) => new ErroApi(404, 'NOT_FOUND', mensagem);
const conflito = (mensagem: string, code = 'CONFLICT') => new ErroApi(409, code, mensagem);
const naoAutenticado = () => new ErroApi(401, 'NAO_AUTENTICADO', 'Entre na sua conta para continuar.');
const semPermissao = () => new ErroApi(403, 'SEM_PERMISSAO', 'Você não tem acesso a esta área.');
const rotaNaoEncontrada = () => new ErroApi(404, 'NOT_FOUND', 'Rota não encontrada');

// ---------------------------------------------------------------------------
// Validação de entrada (o que o Zod faz na borda do backend)

type Leitor<T> = (valor: unknown, caminho: string, problemas: Problema[]) => T;

const texto =
  (max: number, opcoes: { trim?: boolean; min?: number } = {}): Leitor<string> =>
  (valor, caminho, problemas) => {
    if (typeof valor !== 'string') {
      problemas.push({ path: caminho, message: `Invalid input: expected string, received ${valor === null ? 'null' : typeof valor}` });
      return '';
    }
    const v = opcoes.trim ? valor.trim() : valor;
    if (v.length > max) problemas.push({ path: caminho, message: `Too big: expected string to have <=${max} characters` });
    if (opcoes.min !== undefined && v.length < opcoes.min) {
      problemas.push({ path: caminho, message: `Too small: expected string to have >=${opcoes.min} characters` });
    }
    return v;
  };

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;
const uuid: Leitor<string> = (valor, caminho, problemas) => {
  if (typeof valor !== 'string' || !UUID.test(valor)) {
    problemas.push({ path: caminho, message: 'Invalid UUID' });
    return '';
  }
  return valor;
};

const opcional =
  <T>(leitor: Leitor<T>, aceitaNulo = false): Leitor<T | undefined | null> =>
  (valor, caminho, problemas) => {
    if (valor === undefined) return undefined;
    if (valor === null && aceitaNulo) return null;
    return leitor(valor, caminho, problemas);
  };

const comPadrao =
  <T>(leitor: Leitor<T>, padrao: T): Leitor<T> =>
  (valor, caminho, problemas) =>
    valor === undefined ? padrao : leitor(valor, caminho, problemas);

const opcoes =
  <T extends string>(...permitidos: T[]): Leitor<T> =>
  (valor, caminho, problemas) => {
    if (typeof valor !== 'string' || !permitidos.includes(valor as T)) {
      problemas.push({ path: caminho, message: `Invalid option: expected one of ${permitidos.map((p) => `"${p}"`).join('|')}` });
    }
    return valor as T;
  };

const inteiroPositivo =
  (max?: number): Leitor<number> =>
  (valor, caminho, problemas) => {
    const n = Number(valor);
    if (!Number.isInteger(n) || n <= 0 || (max !== undefined && n > max)) {
      problemas.push({ path: caminho, message: 'Invalid input: expected positive integer' });
    }
    return n;
  };

const booleano: Leitor<boolean> = (valor, caminho, problemas) => {
  if (typeof valor !== 'boolean') problemas.push({ path: caminho, message: 'Invalid input: expected boolean' });
  return valor === true;
};

const data: Leitor<string> = (valor, caminho, problemas) => {
  if (typeof valor !== 'string' || !dataValida(valor)) problemas.push({ path: caminho, message: 'Data inválida' });
  return String(valor);
};

const hora: Leitor<string> = (valor, caminho, problemas) => {
  if (typeof valor !== 'string' || !/^([01]\d|2[0-3]):[0-5]\d$/.test(valor)) {
    problemas.push({ path: caminho, message: 'Hora inválida' });
  }
  return String(valor);
};

/** `z.iso.datetime({ offset: true })` → Date. */
const instante: Leitor<Date> = (valor, caminho, problemas) => {
  const ok =
    typeof valor === 'string' &&
    /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}(:\d{2}(\.\d+)?)?(Z|[+-]\d{2}:\d{2})$/.test(valor) &&
    !Number.isNaN(new Date(valor).getTime());
  if (!ok) problemas.push({ path: caminho, message: 'Invalid ISO datetime' });
  return new Date(String(valor));
};

type Esquema = Record<string, Leitor<unknown>>;
type Lido<E extends Esquema> = { [K in keyof E]: ReturnType<E[K]> };

/** Objeto estrito (chave desconhecida é erro), como os `.strict()` do backend. */
const ler = <E extends Esquema>(
  fonte: unknown,
  esquema: E,
  prefixo: 'body' | 'query',
  problemas: Problema[],
): Lido<E> => {
  const objeto = typeof fonte === 'object' && fonte !== null && !Array.isArray(fonte) ? (fonte as Record<string, unknown>) : null;
  if (!objeto) {
    problemas.push({ path: prefixo, message: 'Invalid input: expected object' });
    return {} as Lido<E>;
  }
  const extras = Object.keys(objeto).filter((k) => !(k in esquema));
  if (extras.length) {
    problemas.push({ path: prefixo, message: `Unrecognized key${extras.length > 1 ? 's' : ''}: ${extras.map((k) => `"${k}"`).join(', ')}` });
  }
  const resultado: Record<string, unknown> = {};
  for (const [chave, leitor] of Object.entries(esquema)) {
    resultado[chave] = leitor(objeto[chave], `${prefixo}.${chave}`, problemas);
  }
  return resultado as Lido<E>;
};

const validar = <E extends Esquema>(fonte: unknown, esquema: E, prefixo: 'body' | 'query' = 'body'): Lido<E> => {
  const problemas: Problema[] = [];
  const lido = ler(fonte, esquema, prefixo, problemas);
  if (problemas.length) throw erroValidacao(problemas);
  return lido;
};

const validarId = (id: string) => {
  if (!UUID.test(id)) throw erroValidacao([{ path: 'params.id', message: 'Invalid UUID' }]);
  return id;
};

// ---------------------------------------------------------------------------
// Estado: banco, sessão e limite de tentativas

let banco: Banco = criarBanco();
let sessao: { usuarioId: string } | null = null;
const limite = criarLimiteTentativas();

/** Recria os dados (útil em testes); a página recarregada já faz isso. */
export const reiniciarDemo = () => {
  banco = criarBanco();
  sessao = null;
};

type SessaoAtual = { usuarioId: string; papel: Papel; nome: string; pacienteId: string | null };

/** Igual a carregarSessao (shared/auth/sessao.ts). */
const sessaoAtual = (): SessaoAtual | null => {
  if (!sessao) return null;
  const usuario = banco.usuarios.find((u) => u.id === sessao?.usuarioId && !u.deletedAt);
  if (!usuario) {
    sessao = null;
    return null;
  }
  const paciente = banco.pacientes.find((p) => p.usuarioId === usuario.id);
  return {
    usuarioId: usuario.id,
    papel: usuario.papel,
    nome: usuario.nome,
    pacienteId: paciente && !paciente.deletedAt ? paciente.id : null,
  };
};

const exigirPapel = (papel: Papel): SessaoAtual => {
  const s = sessaoAtual();
  if (!s) throw naoAutenticado();
  if (s.papel !== papel) throw semPermissao();
  if (papel === 'paciente' && !s.pacienteId) throw semPermissao();
  return s;
};

const relogio = (): Relogio => {
  const agora = new Date();
  return { hoje: hojeEmBrasilia(agora), hora: horaEmBrasilia(agora) };
};

// ---------------------------------------------------------------------------
// Formatos de resposta (iguais aos services do backend)

const exameDe = (id: string): Exame => {
  const exame = banco.exames.find((e) => e.id === id);
  if (!exame) throw new Error(`exame ${id} não existe`);
  return exame;
};
const pacienteDe = (id: string): Paciente => {
  const paciente = banco.pacientes.find((p) => p.id === id);
  if (!paciente) throw new Error(`paciente ${id} não existe`);
  return paciente;
};

const exameParaResposta = (e: Exame) => ({
  id: e.id,
  nome: e.nome,
  categoria: e.categoria,
  descricao: e.descricao,
  unidade: e.unidade,
  casasDecimais: e.casasDecimais,
  faixaMin: e.faixaMin.toFixed(e.casasDecimais),
  faixaMax: e.faixaMax.toFixed(e.casasDecimais),
  precoPadrao: e.precoPadrao.toFixed(2),
  referencia: referenciaParaResposta(e),
  seloPreparo: e.seloPreparo,
  orientacao: e.orientacao,
  ativo: e.ativo,
});

const listarExames = (incluirInativos: boolean) =>
  banco.exames
    .filter((e) => !e.deletedAt && (incluirInativos || e.ativo))
    .sort((a, b) => (a.nome < b.nome ? -1 : a.nome > b.nome ? 1 : 0))
    .map(exameParaResposta);

const agendamentoParaResposta = (a: Agendamento) => {
  const exame = exameDe(a.exameId);
  return {
    id: a.id,
    data: a.data,
    hora: a.hora,
    status: a.status,
    exame: { id: exame.id, nome: exame.nome, orientacao: exame.orientacao },
  };
};

const resultadoParaPaciente = (a: Atendimento) => {
  const exame = exameDe(a.exameId);
  return {
    id: a.id,
    realizadoEm: a.realizadoEm.toISOString(),
    valorResultado: a.valorResultado.toFixed(exame.casasDecimais),
    exame: { id: exame.id, nome: exame.nome, unidade: exame.unidade, casasDecimais: exame.casasDecimais },
    // Spec 002: referência vigente do exame e a comparação (sem interpretação clínica).
    referencia: referenciaParaResposta(exame),
    indicacao: compararComReferencia(a.valorResultado, exame.referenciaMin, exame.referenciaMax),
  };
};

const atendimentoParaFarmacia = (a: Atendimento) => ({
  ...resultadoParaPaciente(a),
  pacienteId: a.pacienteId,
  agendamentoId: a.agendamentoId,
  valorCobrado: a.valorCobrado.toFixed(2),
  observacao: a.observacao,
});

const resumoPaciente = (p: Paciente) => ({
  id: p.id,
  nome: p.nome,
  cpf: p.cpf,
  nascimento: p.nascimento,
  celular: p.celular,
  cronico: p.cronico,
  temConta: p.usuarioId !== null,
});

const dadosPublicosLoja = () => ({
  bandeira: {
    nome: banco.loja.bandeira.nome,
    logoUrl: banco.loja.bandeira.logoArquivo ? `/marca/${banco.loja.bandeira.logoArquivo}` : null,
  },
  nome: banco.loja.nome,
  endereco: banco.loja.endereco,
  cidade: banco.loja.cidade,
  uf: banco.loja.uf,
});

const porRealizadoDesc = (a: Atendimento, b: Atendimento) => b.realizadoEm.getTime() - a.realizadoEm.getTime();
const porDataHora = (a: Agendamento, b: Agendamento) =>
  a.data === b.data ? (a.hora < b.hora ? -1 : a.hora > b.hora ? 1 : 0) : a.data < b.data ? -1 : 1;

const atendimentosAtivos = () => banco.atendimentos.filter((a) => !a.deletedAt);
const agendamentosAtivos = () => banco.agendamentos.filter((a) => !a.deletedAt);

// ---------------------------------------------------------------------------
// Regras com estado (services do backend)

/** Índice único parcial do banco: um agendamento "agendado"/"realizado" por horário. */
const horarioOcupado = (data: string, hora: string, ignorarId?: string) =>
  agendamentosAtivos().some(
    (a) =>
      a.id !== ignorarId &&
      a.lojaId === banco.loja.id &&
      a.data === data &&
      a.hora === hora &&
      (a.status === 'agendado' || a.status === 'realizado'),
  );

const horasOcupadas = (dia: string) =>
  new Set(
    agendamentosAtivos()
      .filter((a) => a.data === dia && (a.status === 'agendado' || a.status === 'realizado'))
      .map((a) => a.hora),
  );

const futurosDoPaciente = (pacienteId: string) => {
  const { hoje } = relogio();
  return agendamentosAtivos()
    .filter((a) => a.pacienteId === pacienteId && a.status === 'agendado' && a.data >= hoje)
    .sort((a, b) => porDataHora(a, b) || a.ordem - b.ordem);
};

const MENSAGENS_CONTA = {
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

const normalizarCodigo = (codigo: string) => codigo.replace(/\s+/g, '').toUpperCase();

const exameValido = (exameId: string, exameAtualId?: string) => {
  const exame = banco.exames.find((e) => e.id === exameId && !e.deletedAt);
  if (!exame || (!exame.ativo && exame.id !== exameAtualId)) throw invalido(MSG_RESULTADO.exame);
  return exame;
};

type DadosAtendimento = {
  exameId: string;
  realizadoEm: Date;
  valorResultado: string;
  valorCobrado: string;
  observacao?: string | null;
};

const validarAtendimento = (dados: DadosAtendimento, exameAtualId?: string) => {
  const exame = exameValido(dados.exameId, exameAtualId);
  const r = validarResultado(dados, exame, new Date());
  if (!r.ok) throw invalido(r.mensagem);
  return { exame, ...r };
};

const buscarAtendimento = (id: string, pacienteId?: string) =>
  atendimentosAtivos().find((a) => a.id === id && (!pacienteId || a.pacienteId === pacienteId));

const comprovante = (id: string, pacienteId?: string) => {
  const a = buscarAtendimento(id, pacienteId);
  if (!a) throw naoEncontrado('Comprovante não encontrado.');
  const exame = exameDe(a.exameId);
  const paciente = pacienteDe(a.pacienteId);
  const farmaceutico = banco.usuarios.find((u) => u.id === a.farmaceuticoId);
  const { loja } = banco;
  return {
    loja: {
      bandeira: loja.bandeira.nome,
      logoUrl: loja.bandeira.logoArquivo ? `/marca/${loja.bandeira.logoArquivo}` : null,
      nome: loja.nome,
      endereco: `${loja.endereco} · ${loja.cidade}/${loja.uf}`,
    },
    paciente: { nome: paciente.nome, cpfMascarado: mascararCpf(paciente.cpf), nascimento: paciente.nascimento },
    servico: {
      descricao: 'Exame de análises clínicas — triagem',
      exame: exame.nome,
      valorResultado: a.valorResultado.toFixed(exame.casasDecimais),
      unidade: exame.unidade,
      referencia: referenciaParaResposta(exame),
      indicacao: compararComReferencia(a.valorResultado, exame.referenciaMin, exame.referenciaMax),
      realizadoEm: a.realizadoEm.toISOString(),
      observacao: a.observacao,
    },
    farmaceutico: { nome: farmaceutico?.nome ?? '', registro: 'CRF-SP 00000 (fictício)' },
  };
};

const dadosAtendimento = {
  exameId: uuid,
  realizadoEm: instante,
  valorResultado: texto(30),
  valorCobrado: texto(30),
  observacao: opcional(texto(2000), true),
};

// ---------------------------------------------------------------------------
// Rotas

export type Pedido = {
  metodo: string;
  caminho: string;
  query: Record<string, string>;
  corpo: unknown;
  ehJson: boolean;
};

export type Resposta = { status: number; corpo?: unknown };

const ok = (corpo: unknown, status = 200): Resposta => ({ status, corpo });
const semConteudo = (): Resposta => ({ status: 204 });

const entrar = (papel: Papel, identificador: string, senha: string): Resposta => {
  const chave = `${papel}:${identificador}:demo`;
  if (limite.bloqueado(chave)) {
    throw new ErroApi(429, 'MUITAS_TENTATIVAS', 'Muitas tentativas. Aguarde alguns minutos e tente de novo.');
  }
  const usuario = banco.usuarios.find(
    (u) =>
      u.papel === papel &&
      !u.deletedAt &&
      (papel === 'paciente' ? u.cpf === identificador : u.email?.toLowerCase() === identificador),
  );
  if (!usuario || usuario.senha !== senha) {
    limite.registrarFalha(chave);
    throw new ErroApi(401, 'CREDENCIAIS_INVALIDAS', papel === 'paciente' ? 'CPF ou senha inválidos' : 'E-mail ou senha inválidos');
  }
  limite.limpar(chave);
  sessao = { usuarioId: usuario.id };
  return semConteudo();
};

const rotasAuth = (p: Pedido, partes: string[]): Resposta => {
  const rota = `${p.metodo} ${partes.join('/')}`;
  switch (rota) {
    case 'POST paciente/entrar': {
      const body = validar(p.corpo, { cpf: texto(Infinity), senha: texto(200, { min: 1 }) });
      return entrar('paciente', somenteDigitos(body.cpf), body.senha);
    }
    case 'POST farmaceutico/entrar': {
      const body = validar(p.corpo, { email: texto(200, { trim: true }), senha: texto(200, { min: 1 }) });
      return entrar('farmaceutico', body.email.toLowerCase(), body.senha);
    }
    case 'POST sair':
      sessao = null;
      return semConteudo();
    case 'GET eu': {
      const s = sessaoAtual();
      if (!s) throw naoAutenticado();
      return ok({ papel: s.papel, nome: s.nome });
    }
  }
  throw rotaNaoEncontrada();
};

const criarConta = (p: Pedido): Resposta => {
  const body = validar(p.corpo, {
    nome: texto(120, { trim: true }),
    cpf: texto(20),
    nascimento: texto(10),
    celular: texto(20),
    senha: texto(200),
    codigo: texto(60),
  });
  const input = { ...body, cpf: somenteDigitos(body.cpf), celular: somenteDigitos(body.celular) };
  if (input.nome.length < 3) throw invalido(MENSAGENS_CONTA.nome);
  if (!cpfValido(input.cpf)) throw invalido(MENSAGENS_CONTA.cpf, 'CPF_INVALIDO');
  if (!dataValida(input.nascimento) || input.nascimento > hojeEmBrasilia()) throw invalido(MENSAGENS_CONTA.nascimento);
  if (input.celular.length !== 11) throw invalido(MENSAGENS_CONTA.celular);
  if (input.senha.length < 6) throw invalido(MENSAGENS_CONTA.senha);
  if (input.senha.length > 72) throw invalido(MENSAGENS_CONTA.senhaLonga);
  if (normalizarCodigo(input.codigo) === '') throw invalido(MENSAGENS_CONTA.codigoVazio);
  if (normalizarCodigo(banco.loja.codigoCadastro) !== normalizarCodigo(input.codigo)) {
    throw invalido(MENSAGENS_CONTA.codigo, 'CODIGO_INVALIDO');
  }

  const existente = banco.pacientes.find((x) => x.cpf === input.cpf && !x.deletedAt);
  const usuarioComCpf = banco.usuarios.some((u) => u.cpf === input.cpf && !u.deletedAt);
  if (existente?.usuarioId || usuarioComCpf) throw conflito(MENSAGENS_CONTA.jaTemConta, 'CPF_JA_TEM_CONTA');
  if (existente && existente.nascimento !== input.nascimento) {
    throw invalido(MENSAGENS_CONTA.nascimentoNaoConfere, 'NASCIMENTO_NAO_CONFERE');
  }

  const usuarioId = novoId();
  banco.usuarios.push({ id: usuarioId, papel: 'paciente', nome: input.nome, cpf: input.cpf, email: null, senha: input.senha, deletedAt: null });
  if (existente) {
    // Cadastrado no balcão: liga a conta; celular só se estava vazio.
    existente.usuarioId = usuarioId;
    existente.celular = existente.celular ?? input.celular;
  } else {
    banco.pacientes.push({
      id: novoId(),
      lojaId: banco.loja.id,
      usuarioId,
      nome: input.nome,
      cpf: input.cpf,
      nascimento: input.nascimento,
      celular: input.celular,
      cronico: false,
      deletedAt: null,
    });
  }
  sessao = { usuarioId };
  return ok({ ok: true }, 201);
};

const rotasPaciente = (p: Pedido, partes: string[]): Resposta => {
  const s = exigirPapel('paciente');
  const pacienteId = s.pacienteId ?? '';
  const [recurso, id, sub] = partes;

  if (p.metodo === 'GET' && partes.length === 0) {
    const paciente = banco.pacientes.find((x) => x.id === pacienteId && !x.deletedAt);
    if (!paciente) throw naoEncontrado('Paciente não encontrado.');
    return ok({ nome: paciente.nome });
  }
  if (p.metodo === 'GET' && recurso === 'exames' && !id) return ok({ data: listarExames(false) });

  if (recurso === 'atendimentos') {
    if (p.metodo === 'GET' && !id) {
      const { limit } = validar(p.query, { limit: opcional(inteiroPositivo(100)) }, 'query');
      const lista = atendimentosAtivos()
        .filter((a) => a.pacienteId === pacienteId)
        .sort(porRealizadoDesc)
        .slice(0, limit ?? undefined);
      return ok({ data: lista.map(resultadoParaPaciente) });
    }
    if (p.metodo === 'GET' && id && sub === 'comprovante' && partes.length === 3) {
      return ok(comprovante(validarId(id), pacienteId));
    }
  }

  if (p.metodo === 'GET' && recurso === 'dias-disponiveis' && !id) {
    validar(p.query, { exameId: opcional(uuid) }, 'query');
    const r = relogio();
    return ok({
      data: diasDaJanela(r.hoje).map((dia) => ({
        data: dia,
        temHorarioLivre: horariosLivres(dia, horasOcupadas(dia), r).length > 0,
      })),
    });
  }
  if (p.metodo === 'GET' && recurso === 'horarios-livres' && !id) {
    const query = validar(p.query, { exameId: opcional(uuid), data }, 'query');
    return ok({ data: horariosLivres(query.data, horasOcupadas(query.data), relogio()) });
  }
  if (recurso === 'agendamentos' && !id) {
    if (p.metodo === 'GET') return ok({ data: futurosDoPaciente(pacienteId).map(agendamentoParaResposta) });
    if (p.metodo === 'POST') {
      const body = validar(p.corpo, { exameId: uuid, data, hora });
      const exame = banco.exames.find((e) => e.id === body.exameId && e.ativo && !e.deletedAt);
      if (!exame) throw invalido('Exame indisponível.', 'EXAME_INDISPONIVEL');
      if (!horarioPermitido(body.data, body.hora, relogio())) throw invalido('Horário indisponível.', 'HORARIO_INDISPONIVEL');
      if (horarioOcupado(body.data, body.hora)) {
        throw conflito('Este horário acabou de ser reservado. Escolha outro.', 'HORARIO_OCUPADO');
      }
      const novo: Agendamento = {
        id: novoId(),
        lojaId: banco.loja.id,
        pacienteId,
        exameId: exame.id,
        data: body.data,
        hora: body.hora,
        status: 'agendado',
        deletedAt: null,
        ordem: proximaOrdem(),
      };
      banco.agendamentos.push(novo);
      return ok(agendamentoParaResposta(novo), 201);
    }
  }
  throw rotaNaoEncontrada();
};

const rotasPacientesFarmacia = (p: Pedido, id: string | undefined, resto: string[]): Resposta => {
  if (!id && p.metodo === 'GET') {
    const query = validar(
      p.query,
      { page: comPadrao(inteiroPositivo(), 1), pageSize: comPadrao(inteiroPositivo(100), 20), busca: comPadrao(texto(100), '') },
      'query',
    );
    const filtrados = banco.pacientes
      .filter((x) => x.lojaId === banco.loja.id && !x.deletedAt)
      .sort((a, b) => (a.nome < b.nome ? -1 : a.nome > b.nome ? 1 : 0))
      .filter((x) => combinaComBusca(x, query.busca));
    const inicio = (query.page - 1) * query.pageSize;
    return ok({
      data: filtrados.slice(inicio, inicio + query.pageSize).map(resumoPaciente),
      meta: { page: query.page, pageSize: query.pageSize, total: filtrados.length },
    });
  }

  if (!id && p.metodo === 'POST') {
    const body = validar(p.corpo, {
      nome: texto(120, { trim: true }),
      cpf: texto(20),
      nascimento: texto(10),
      celular: opcional(texto(20), true),
      cronico: comPadrao(booleano, false),
    });
    const cpf = somenteDigitos(body.cpf);
    const celular = body.celular ? somenteDigitos(body.celular) : '';
    if (body.nome.length < 3) throw invalido(MENSAGENS_BALCAO.nome);
    if (!cpfValido(cpf)) throw invalido(MENSAGENS_BALCAO.cpf);
    if (!dataValida(body.nascimento) || body.nascimento > hojeEmBrasilia()) throw invalido(MENSAGENS_BALCAO.nascimento);
    if (celular && celular.length < 10) throw invalido(MENSAGENS_BALCAO.celular);
    if (banco.pacientes.some((x) => x.cpf === cpf && !x.deletedAt)) throw conflito(MENSAGENS_BALCAO.duplicado, 'CPF_DUPLICADO');
    const criado: Paciente = {
      id: novoId(),
      lojaId: banco.loja.id,
      usuarioId: null,
      nome: body.nome,
      cpf,
      nascimento: body.nascimento,
      celular: celular || null,
      cronico: body.cronico,
      deletedAt: null,
    };
    banco.pacientes.push(criado);
    return ok(resumoPaciente(criado), 201);
  }

  if (id && resto.length === 0 && p.metodo === 'GET') {
    const paciente = banco.pacientes.find((x) => x.id === validarId(id) && !x.deletedAt);
    if (!paciente) throw naoEncontrado('Paciente não encontrado.');
    const { hoje } = relogio();
    const proximos = agendamentosAtivos()
      .filter((a) => a.pacienteId === paciente.id && a.status === 'agendado' && a.data >= hoje)
      .sort((a, b) => porDataHora(a, b) || a.ordem - b.ordem);
    const atendimentos = atendimentosAtivos()
      .filter((a) => a.pacienteId === paciente.id)
      .sort(porRealizadoDesc);

    // Séries do gráfico de evolução: uma por exame, em ordem de data (§3.6).
    const series = new Map<string, { exame: { id: string; nome: string; unidade: string }; pontos: { realizadoEm: string; valor: string }[] }>();
    for (const a of [...atendimentos].reverse()) {
      const exame = exameDe(a.exameId);
      const serie = series.get(a.exameId) ?? { exame: { id: exame.id, nome: exame.nome, unidade: exame.unidade }, pontos: [] };
      serie.pontos.push({ realizadoEm: a.realizadoEm.toISOString(), valor: a.valorResultado.toFixed(exame.casasDecimais) });
      series.set(a.exameId, serie);
    }

    return ok({
      paciente: resumoPaciente(paciente),
      proximosAgendamentos: proximos.map((a) => {
        const exame = exameDe(a.exameId);
        return { id: a.id, data: a.data, hora: a.hora, status: a.status, exame: { id: exame.id, nome: exame.nome } };
      }),
      atendimentos: atendimentos.map(atendimentoParaFarmacia),
      series: [...series.values()],
    });
  }
  throw rotaNaoEncontrada();
};

const rotasAtendimentosFarmacia = (p: Pedido, s: SessaoAtual, id: string | undefined, resto: string[]): Resposta => {
  if (!id && p.metodo === 'POST') {
    const dados = validar(p.corpo, {
      ...dadosAtendimento,
      pacienteId: uuid,
      agendamentoId: opcional(uuid, true),
    });
    const paciente = banco.pacientes.find((x) => x.id === dados.pacienteId && !x.deletedAt);
    if (!paciente) throw naoEncontrado('Paciente não encontrado.');

    let exameId = dados.exameId;
    let agendamento: Agendamento | undefined;
    if (dados.agendamentoId) {
      agendamento = agendamentosAtivos().find((a) => a.id === dados.agendamentoId && a.pacienteId === paciente.id);
      if (!agendamento) throw naoEncontrado('Agendamento não encontrado.');
      if (agendamento.status !== 'agendado') throw conflito('Este agendamento já foi atualizado.', 'AGENDAMENTO_JA_ATUALIZADO');
      exameId = agendamento.exameId; // exame travado no do agendamento (§3.7)
    }

    const v = validarAtendimento({ ...dados, exameId }, exameId);
    if (agendamento) agendamento.status = 'realizado';
    const criado: Atendimento = {
      id: novoId(),
      lojaId: banco.loja.id,
      pacienteId: paciente.id,
      exameId: v.exame.id,
      agendamentoId: dados.agendamentoId ?? null,
      farmaceuticoId: s.usuarioId,
      valorResultado: v.valorResultado,
      realizadoEm: dados.realizadoEm,
      valorCobrado: v.valorCobrado,
      observacao: v.observacao,
      deletedAt: null,
    };
    banco.atendimentos.push(criado);
    return ok(atendimentoParaFarmacia(criado), 201);
  }

  if (!id) throw rotaNaoEncontrada();

  if (resto.length === 1 && resto[0] === 'comprovante' && p.metodo === 'GET') {
    return ok(comprovante(validarId(id)));
  }
  if (resto.length > 0) throw rotaNaoEncontrada();

  const NAO_ENCONTRADO = 'Atendimento não encontrado.';
  if (p.metodo === 'GET') {
    const a = buscarAtendimento(validarId(id));
    if (!a) throw naoEncontrado(NAO_ENCONTRADO);
    return ok(atendimentoParaFarmacia(a));
  }
  if (p.metodo === 'PATCH') {
    validarId(id);
    const dados = validar(p.corpo, dadosAtendimento);
    const atual = buscarAtendimento(id);
    if (!atual) throw naoEncontrado(NAO_ENCONTRADO);
    // Veio de agendamento: o exame continua o do agendamento.
    const exameId = atual.agendamentoId ? atual.exameId : dados.exameId;
    const v = validarAtendimento({ ...dados, exameId }, atual.exameId);
    Object.assign(atual, {
      exameId: v.exame.id,
      valorResultado: v.valorResultado,
      realizadoEm: dados.realizadoEm,
      valorCobrado: v.valorCobrado,
      observacao: v.observacao,
    });
    return ok(atendimentoParaFarmacia(atual));
  }
  if (p.metodo === 'DELETE') {
    const atual = buscarAtendimento(validarId(id));
    if (!atual) throw naoEncontrado(NAO_ENCONTRADO);
    // Exclusão lógica; o agendamento ligado volta para "agendado" (FR-013).
    atual.deletedAt = new Date();
    if (atual.agendamentoId) {
      const agendamento = banco.agendamentos.find((a) => a.id === atual.agendamentoId && a.status === 'realizado');
      if (agendamento) agendamento.status = 'agendado';
    }
    return semConteudo();
  }
  throw rotaNaoEncontrada();
};

const rotasFarmacia = (p: Pedido, partes: string[]): Resposta => {
  const s = exigirPapel('farmaceutico');
  const [recurso, id, ...resto] = partes;

  if (recurso === 'loja' && !id && p.metodo === 'GET') {
    return ok({ ...dadosPublicosLoja(), codigoCadastro: banco.loja.codigoCadastro });
  }
  if (recurso === 'exames' && !id && p.metodo === 'GET') {
    const query = validar(p.query, { incluirInativos: comPadrao(opcoes('true', 'false'), 'false') }, 'query');
    return ok({ data: listarExames(query.incluirInativos === 'true') });
  }
  if (recurso === 'pacientes') return rotasPacientesFarmacia(p, id, resto);
  if (recurso === 'atendimentos') return rotasAtendimentosFarmacia(p, s, id, resto);

  if (recurso === 'painel' && !id && p.metodo === 'GET') {
    const query = validar(p.query, { periodo: comPadrao(opcoes<Periodo>('hoje', '7dias', '30dias', 'mes'), '30dias') }, 'query');
    const r = relogio();
    const de = inicioDoPeriodo(query.periodo, r.hoje);
    const desde = inicioDoDia(de).getTime();
    const ate = inicioDoDia(somarDias(r.hoje, 1)).getTime();
    const atendimentos = atendimentosAtivos().filter(
      (a) => a.lojaId === banco.loja.id && a.realizadoEm.getTime() >= desde && a.realizadoEm.getTime() < ate,
    );
    const agendamentos = agendamentosAtivos().filter((a) => a.lojaId === banco.loja.id && a.data >= de && a.data <= r.hoje);
    return ok(
      calcularPainel(
        query.periodo,
        r,
        atendimentos.map((a) => ({ dia: hojeEmBrasilia(a.realizadoEm), pacienteId: a.pacienteId, valorCobrado: a.valorCobrado })),
        agendamentos.map((a) => ({ data: a.data, hora: a.hora, status: a.status })),
      ),
    );
  }

  if (recurso === 'agenda' && !id && p.metodo === 'GET') {
    const query = validar(p.query, { data }, 'query');
    const lista = agendamentosAtivos()
      .filter((a) => a.lojaId === banco.loja.id && a.data === query.data)
      .sort((a, b) => porDataHora(a, b) || a.ordem - b.ordem);
    const contar = (status: string) => lista.filter((a) => a.status === status).length;
    return ok({
      data: query.data,
      contadores: { agendados: contar('agendado'), realizados: contar('realizado'), naoCompareceram: contar('nao_compareceu') },
      agendamentos: lista.map((a) => {
        const paciente = pacienteDe(a.pacienteId);
        const exame = exameDe(a.exameId);
        return {
          id: a.id,
          data: a.data,
          hora: a.hora,
          status: a.status,
          paciente: { id: paciente.id, nome: paciente.nome },
          exame: { id: exame.id, nome: exame.nome },
        };
      }),
    });
  }

  if (recurso === 'agendamentos' && id && resto.length === 1 && resto[0] === 'status' && p.metodo === 'PATCH') {
    validarId(id);
    const body = validar(p.corpo, { status: opcoes('nao_compareceu', 'cancelado') });
    const agendamento = agendamentosAtivos().find((a) => a.id === id);
    if (!agendamento) throw naoEncontrado('Agendamento não encontrado.');
    // Só sai de "agendado" (data-model.md, transições).
    if (agendamento.status !== 'agendado') throw conflito('Este agendamento já foi atualizado.', 'AGENDAMENTO_JA_ATUALIZADO');
    agendamento.status = body.status;
    return ok({ id, status: body.status });
  }

  throw rotaNaoEncontrada();
};

const rotear = (p: Pedido): Resposta => {
  if (p.metodo === 'GET' && (p.caminho === '/health' || p.caminho === '/health/ready')) return ok({ status: 'ok' });
  if (!p.caminho.startsWith('/api/v1/')) throw rotaNaoEncontrada();

  // exigir-json.ts: POST precisa ser JSON.
  if (p.metodo === 'POST' && !p.ehJson) throw new ErroApi(415, 'TIPO_NAO_SUPORTADO', 'Envie os dados em JSON.');

  const partes = p.caminho.slice('/api/v1/'.length).split('/').filter(Boolean).map(decodeURIComponent);
  const [modulo, ...resto] = partes;
  switch (modulo) {
    case 'auth':
      return rotasAuth(p, resto);
    case 'contas':
      if (resto.length === 0 && p.metodo === 'POST') return criarConta(p);
      break;
    case 'loja':
      if (resto.length === 0 && p.metodo === 'GET') return ok(dadosPublicosLoja());
      break;
    case 'me':
      return rotasPaciente(p, resto);
    case 'farmacia':
      return rotasFarmacia(p, resto);
  }
  throw rotaNaoEncontrada();
};

/** Ponto de entrada: sempre devolve uma resposta (erros viram o corpo padrão da API). */
export const atender = (p: Pedido): Resposta => {
  try {
    return rotear(p);
  } catch (erro) {
    if (erro instanceof ErroApi) {
      return { status: erro.status, corpo: { error: { code: erro.code, message: erro.message, details: erro.details } } };
    }
    console.error('[demo] erro inesperado na API falsa', erro);
    return { status: 500, corpo: { error: { code: 'INTERNAL_ERROR', message: 'Erro interno do servidor', details: [] } } };
  }
};
