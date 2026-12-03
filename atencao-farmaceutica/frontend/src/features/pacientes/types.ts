import type { StatusAgendamento } from "@/components/ui/StatusBadge";
import type { Indicacao, Referencia } from "@/lib/referencia";

/** Paciente como vem da API da farmácia (CPF e celular só com dígitos). */
export type Paciente = {
  id: string;
  nome: string;
  cpf: string;
  nascimento: string;
  celular: string | null;
  cronico: boolean;
  temConta: boolean;
};

/** Resposta de GET /farmacia/pacientes. */
export type ListaDePacientes = {
  data: Paciente[];
  meta: { page: number; pageSize: number; total: number };
};

export type ProximoAgendamento = {
  id: string;
  data: string;
  hora: string;
  status: StatusAgendamento;
  exame: { id: string; nome: string };
};

export type AtendimentoDaFicha = {
  id: string;
  realizadoEm: string;
  valorResultado: string;
  valorCobrado: string;
  observacao: string | null;
  pacienteId: string;
  agendamentoId: string | null;
  exame: { id: string; nome: string; unidade: string; casasDecimais: number };
  /** Spec 002: referência vigente do exame e a comparação (null = exame sem referência). */
  referencia: Referencia | null;
  indicacao: Indicacao | null;
};

export type SerieDeExame = {
  exame: { id: string; nome: string; unidade: string };
  pontos: { realizadoEm: string; valor: string }[];
};

/** Resposta de GET /farmacia/pacientes/:id. */
export type FichaDoPaciente = {
  paciente: Paciente;
  proximosAgendamentos: ProximoAgendamento[];
  atendimentos: AtendimentoDaFicha[];
  series: SerieDeExame[];
};

/** Campos do formulário "Novo paciente". */
export type CamposNovoPaciente = {
  nome: string;
  cpf: string;
  nascimento: string;
  celular: string;
  cronico: boolean;
};

export type ErrosNovoPaciente = Partial<Record<keyof CamposNovoPaciente, string>>;
