/** Exame como vem de GET /farmacia/exames (decimais em texto com ponto). */
export type Exame = {
  id: string;
  nome: string;
  categoria: string;
  unidade: string;
  casasDecimais: number;
  faixaMin: string;
  faixaMax: string;
  precoPadrao: string;
  seloPreparo: string | null;
  orientacao: string | null;
  ativo: boolean;
};

/** Agendamento de origem do registro (vem da agenda do dia ou da ficha). */
export type AgendamentoDeOrigem = {
  id: string;
  data: string;
  hora: string;
  status: string;
  exame: { id: string; nome: string };
};

/** Resposta de GET /farmacia/atendimentos/:id. */
export type AtendimentoSalvo = {
  id: string;
  realizadoEm: string;
  valorResultado: string;
  valorCobrado: string;
  observacao: string | null;
  pacienteId: string;
  agendamentoId: string | null;
  exame: { id: string; nome: string; unidade: string; casasDecimais: number };
};

/** Valores digitados no formulário (texto, como a pessoa vê). */
export type CamposAtendimento = {
  exameId: string;
  quando: string;
  resultado: string;
  valor: string;
  observacao: string;
};

export type ErrosAtendimento = Partial<Record<"exameId" | "quando" | "resultado" | "valor", string>>;

/** O que a tela precisa para abrir o formulário. */
export type ContextoAtendimento = {
  pacienteNome: string;
  exames: Exame[];
  agendamento: AgendamentoDeOrigem | null;
  atendimento: AtendimentoSalvo | null;
};
