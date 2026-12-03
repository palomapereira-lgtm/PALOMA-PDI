/**
 * Banco em memória do modo demonstração. Mesmo seed de backend/src/seed/recarregar.ts,
 * com datas relativas a hoje (Brasília). Some ao recarregar a página — de propósito.
 * Spec 002: TSH, Glicemia capilar e Vitamina D ativos, com faixa de referência.
 * Diferenças: bandeira fictícia sem logo, código de cadastro e senhas só de demonstração.
 */
import { diaDaSemana, hojeEmBrasilia, instanteDe, somarDias } from './backend/tempo';
import { DEMO } from './credenciais';

export type Papel = 'paciente' | 'farmaceutico';
export type StatusAgendamento = 'agendado' | 'realizado' | 'nao_compareceu' | 'cancelado';

export type Usuario = {
  id: string;
  papel: Papel;
  nome: string;
  cpf: string | null;
  email: string | null;
  senha: string;
  deletedAt: Date | null;
};

export type Paciente = {
  id: string;
  lojaId: string;
  usuarioId: string | null;
  nome: string;
  cpf: string;
  nascimento: string;
  celular: string | null;
  cronico: boolean;
  deletedAt: Date | null;
};

export type Exame = {
  id: string;
  nome: string;
  categoria: string;
  descricao: string;
  unidade: string;
  casasDecimais: number;
  faixaMin: number;
  faixaMax: number;
  precoPadrao: number;
  referenciaMin: number | null;
  referenciaMax: number | null;
  referenciaNota: string | null;
  seloPreparo: string;
  orientacao: string;
  ativo: boolean;
  deletedAt: Date | null;
};

export type Agendamento = {
  id: string;
  lojaId: string;
  pacienteId: string;
  exameId: string;
  data: string;
  hora: string;
  status: StatusAgendamento;
  deletedAt: Date | null;
  /** Ordem de criação (desempate da agenda, como o createdAt do banco). */
  ordem: number;
};

export type Atendimento = {
  id: string;
  lojaId: string;
  pacienteId: string;
  exameId: string;
  agendamentoId: string | null;
  farmaceuticoId: string;
  valorResultado: number;
  realizadoEm: Date;
  valorCobrado: number;
  observacao: string | null;
  deletedAt: Date | null;
};

export type Loja = {
  id: string;
  bandeira: { nome: string; logoArquivo: string | null };
  nome: string;
  endereco: string;
  cidade: string;
  uf: string;
  codigoCadastro: string;
};

export type Banco = {
  loja: Loja;
  usuarios: Usuario[];
  pacientes: Paciente[];
  exames: Exame[];
  agendamentos: Agendamento[];
  atendimentos: Atendimento[];
};

/** UUID v4 com `crypto.getRandomValues` (funciona fora de HTTPS, ao contrário de randomUUID). */
export const novoId = (): string => {
  const b = crypto.getRandomValues(new Uint8Array(16));
  b[6] = ((b[6] ?? 0) & 0x0f) | 0x40;
  b[8] = ((b[8] ?? 0) & 0x3f) | 0x80;
  const h = [...b].map((x) => x.toString(16).padStart(2, '0')).join('');
  return `${h.slice(0, 8)}-${h.slice(8, 12)}-${h.slice(12, 16)}-${h.slice(16, 20)}-${h.slice(20)}`;
};

let contadorOrdem = 0;
export const proximaOrdem = () => ++contadorOrdem;

type PacienteSeed = Omit<Paciente, 'id' | 'lojaId' | 'usuarioId' | 'deletedAt'> & {
  chave: string;
  temConta: boolean;
};

const PACIENTES: PacienteSeed[] = [
  { chave: 'maria', nome: 'Maria Aparecida Souza', cpf: '12345678909', nascimento: '1968-03-12', celular: '11987650001', cronico: true, temConta: true },
  { chave: 'ana', nome: 'Ana Beatriz Rocha', cpf: '98765432100', nascimento: '1985-09-04', celular: '11987650002', cronico: false, temConta: true },
  { chave: 'pedro', nome: 'Pedro Henrique Alves', cpf: '52998224725', nascimento: '1992-11-20', celular: '11987650003', cronico: false, temConta: true },
  { chave: 'jose', nome: 'José Carlos Lima', cpf: '11144477735', nascimento: '1959-07-25', celular: '11987650004', cronico: true, temConta: false },
  { chave: 'lucia', nome: 'Lúcia Ferreira', cpf: '39053344705', nascimento: '1974-01-30', celular: null, cronico: false, temConta: false },
];

type ChaveExame = 'tsh' | 'glic' | 'vitd';

/** [paciente, exame, dias atrás, hora, resultado] — atendimentos realizados. */
const REALIZADOS: [string, ChaveExame, number, string, number][] = [
  ['maria', 'tsh', 170, '09:00', 6.8],
  ['maria', 'tsh', 120, '10:30', 5.2],
  ['maria', 'tsh', 75, '08:30', 4.1],
  ['maria', 'tsh', 20, '15:00', 3.6],
  ['maria', 'tsh', 0, '08:00', 2.9],
  ['jose', 'tsh', 160, '11:00', 8.4],
  ['jose', 'tsh', 100, '09:30', 6.1],
  ['jose', 'tsh', 25, '14:30', 4.5],
  ['jose', 'tsh', 10, '10:00', 3.8],
  ['ana', 'tsh', 140, '16:00', 1.85],
  ['ana', 'tsh', 28, '13:30', 2.1],
  ['ana', 'tsh', 5, '09:00', 1.95],
  ['pedro', 'tsh', 90, '17:00', 2.4],
  ['pedro', 'tsh', 15, '11:30', 2.7],
  ['lucia', 'tsh', 3, '10:30', 3.1],
  // Spec 002: glicemia e vitamina D, com casos abaixo, dentro e acima da referência.
  ['maria', 'vitd', 6, '14:00', 24.0],
  ['ana', 'glic', 6, '08:00', 92],
  ['jose', 'glic', 4, '08:30', 112],
  ['pedro', 'vitd', 2, '15:00', 34.5],
];

export const criarBanco = (agora: Date = new Date()): Banco => {
  const hoje = hojeEmBrasilia(agora);
  const amanha = somarDias(hoje, 1);
  const proximoDiaUtil = diaDaSemana(amanha) === 0 ? somarDias(hoje, 2) : amanha;

  const loja: Loja = {
    id: novoId(),
    bandeira: { nome: 'Farmácia Demonstração', logoArquivo: null },
    nome: 'Unidade Demonstração',
    endereco: 'Rua Exemplo, 100',
    cidade: 'Cidade Exemplo',
    uf: 'SP',
    codigoCadastro: DEMO.codigoCadastro,
  };

  const tsh: Exame = {
    id: novoId(),
    nome: 'TSH',
    categoria: 'Tireoide',
    descricao: 'Mede o hormônio que mostra como a tireoide está funcionando.',
    unidade: 'mUI/L',
    casasDecimais: 2,
    faixaMin: 0.01,
    faixaMax: 100,
    precoPadrao: 40,
    referenciaMin: 0.4,
    referenciaMax: 4.5,
    referenciaNota: 'Adultos',
    seloPreparo: 'Sem jejum',
    orientacao: 'Não é necessário jejum. Informe ao farmacêutico os medicamentos que você usa.',
    ativo: true,
    deletedAt: null,
  };
  const glicemia: Exame = {
    id: novoId(),
    nome: 'Glicemia capilar',
    categoria: 'Diabetes',
    descricao: 'Mede a quantidade de açúcar no sangue.',
    unidade: 'mg/dL',
    casasDecimais: 0,
    faixaMin: 20,
    faixaMax: 600,
    precoPadrao: 10,
    referenciaMin: 70,
    referenciaMax: 99,
    referenciaNota: 'Adultos, em jejum',
    seloPreparo: 'Jejum de 8 horas',
    orientacao: 'Faça jejum de 8 horas antes do exame. Água é permitida.',
    ativo: true,
    deletedAt: null,
  };
  const vitaminaD: Exame = {
    id: novoId(),
    nome: 'Vitamina D',
    categoria: 'Vitaminas',
    descricao: 'Mede a vitamina D (25-OH) no sangue.',
    unidade: 'ng/mL',
    casasDecimais: 1,
    faixaMin: 3,
    faixaMax: 150,
    precoPadrao: 60,
    referenciaMin: 30,
    referenciaMax: 100,
    referenciaNota: 'Grupos de risco',
    seloPreparo: 'Sem jejum',
    orientacao: 'Não é necessário jejum. Informe ao farmacêutico se você toma suplemento de vitamina D.',
    ativo: true,
    deletedAt: null,
  };
  // Valores de referência fictícios desta versão de teste (spec 002) — validar com farmacêutico.
  const exames: Record<ChaveExame, Exame> = { tsh, glic: glicemia, vitd: vitaminaD };

  const farmaceutico: Usuario = {
    id: novoId(),
    papel: 'farmaceutico',
    nome: 'Farmacêutico Demo',
    cpf: null,
    email: DEMO.emailFarmaceutico,
    senha: DEMO.senha,
    deletedAt: null,
  };

  const usuarios: Usuario[] = [farmaceutico];
  const pacientes: Paciente[] = [];
  const ids = new Map<string, string>();
  for (const { chave, temConta, ...p } of PACIENTES) {
    let usuarioId: string | null = null;
    if (temConta) {
      usuarioId = novoId();
      usuarios.push({ id: usuarioId, papel: 'paciente', nome: p.nome, cpf: p.cpf, email: null, senha: DEMO.senha, deletedAt: null });
    }
    const id = novoId();
    pacientes.push({ id, lojaId: loja.id, usuarioId, deletedAt: null, ...p });
    ids.set(chave, id);
  }
  const id = (chave: string) => ids.get(chave) ?? '';

  const agendamentos: Agendamento[] = [];
  const atendimentos: Atendimento[] = [];
  for (const [chave, chaveExame, diasAtras, hora, resultado] of REALIZADOS) {
    const exame = exames[chaveExame];
    const data = somarDias(hoje, -diasAtras);
    const agendamento: Agendamento = {
      id: novoId(),
      lojaId: loja.id,
      pacienteId: id(chave),
      exameId: exame.id,
      data,
      hora,
      status: 'realizado',
      deletedAt: null,
      ordem: proximaOrdem(),
    };
    agendamentos.push(agendamento);
    atendimentos.push({
      id: novoId(),
      lojaId: loja.id,
      pacienteId: id(chave),
      exameId: exame.id,
      agendamentoId: agendamento.id,
      farmaceuticoId: farmaceutico.id,
      valorResultado: resultado,
      realizadoEm: instanteDe(data, hora),
      valorCobrado: exame.precoPadrao,
      observacao: null,
      deletedAt: null,
    });
  }

  const outros: [string, string, string, StatusAgendamento][] = [
    ['pedro', somarDias(hoje, -12), '10:00', 'nao_compareceu'],
    ['lucia', somarDias(hoje, -40), '14:00', 'nao_compareceu'],
    ['ana', somarDias(hoje, -8), '15:30', 'cancelado'],
    ['ana', hoje, '10:00', 'agendado'],
    ['pedro', hoje, '11:30', 'agendado'],
    ['jose', hoje, '14:00', 'agendado'],
    ['lucia', hoje, '16:00', 'agendado'],
    ['maria', proximoDiaUtil, '08:30', 'agendado'],
    ['pedro', proximoDiaUtil, '13:00', 'agendado'],
    ['jose', proximoDiaUtil, '15:30', 'agendado'],
  ];
  for (const [chave, data, hora, status] of outros) {
    agendamentos.push({
      id: novoId(),
      lojaId: loja.id,
      pacienteId: id(chave),
      exameId: tsh.id,
      data,
      hora,
      status,
      deletedAt: null,
      ordem: proximaOrdem(),
    });
  }

  return { loja, usuarios, pacientes, exames: [tsh, glicemia, vitaminaD], agendamentos, atendimentos };
};
