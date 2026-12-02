import type { StatusAgendamento } from "@/components/ui/StatusBadge";

/** Um item de GET /farmacia/agenda. */
export type AgendamentoDoDia = {
  id: string;
  data: string;
  hora: string;
  status: StatusAgendamento;
  paciente: { id: string; nome: string };
  exame: { id: string; nome: string };
};

/** Resposta de GET /farmacia/agenda?data=AAAA-MM-DD. */
export type AgendaDoDia = {
  data: string;
  contadores: { agendados: number; realizados: number; naoCompareceram: number };
  agendamentos: AgendamentoDoDia[];
};

/** Mudanças de status que a farmácia faz pela Agenda. */
export type NovoStatus = "nao_compareceu" | "cancelado";
