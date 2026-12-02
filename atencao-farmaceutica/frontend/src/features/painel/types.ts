export type Periodo = "hoje" | "7dias" | "30dias" | "mes";

/** Resposta de GET /farmacia/painel (dinheiro em texto com ponto). */
export type DadosPainel = {
  periodo: Periodo;
  de: string;
  ate: string;
  examesRealizados: number;
  faturamento: string;
  ticketMedio: string;
  pacientesAtendidos: number;
  agendamentos: number;
  comparecimento: number | null;
  grafico: {
    agrupamento: "dia" | "semana";
    barras: { inicio: string; exames: number }[];
  };
};
