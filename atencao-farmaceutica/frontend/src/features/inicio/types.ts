import type { StatusAgendamento } from "@/components/ui/StatusBadge";
import type { ResultadoResumo } from "@/features/resultados";

/** Exame ativo (GET /api/v1/me/exames). Preço em texto com ponto ("40.00"). */
export type ExameDisponivel = {
  id: string;
  nome: string;
  categoria: string;
  descricao: string | null;
  precoPadrao: string;
  seloPreparo: string | null;
  referencia: { min: string; max: string; nota: string | null } | null;
};

/** Agendamento futuro (GET /api/v1/me/agendamentos). */
export type ProximoAgendamento = {
  id: string;
  data: string;
  hora: string;
  status: StatusAgendamento;
  exame: { id: string; nome: string; orientacao: string | null };
};

export type DadosInicio = {
  primeiroNome: string;
  agendamentos: ProximoAgendamento[];
  exames: ExameDisponivel[];
  resultados: ResultadoResumo[];
};
