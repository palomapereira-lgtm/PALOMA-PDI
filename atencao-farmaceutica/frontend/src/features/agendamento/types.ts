/** Exame ativo (GET /api/v1/me/exames). Preço em texto com ponto ("40.00"). */
export type ExameAgendavel = {
  id: string;
  nome: string;
  categoria: string;
  precoPadrao: string;
  seloPreparo: string | null;
  orientacao: string | null;
};

/** Dia da janela de agendamento (GET /api/v1/me/dias-disponiveis). */
export type DiaDisponivel = { data: string; temHorarioLivre: boolean };

/** Resposta de POST /api/v1/me/agendamentos. */
export type AgendamentoCriado = {
  id: string;
  data: string;
  hora: string;
  exame: { id: string; nome: string; orientacao: string | null };
};

export type Etapa = 1 | 2 | 3;
