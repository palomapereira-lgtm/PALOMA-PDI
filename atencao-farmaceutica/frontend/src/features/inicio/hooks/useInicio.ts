import { api } from "@/lib/api";
import type { ResultadoResumo } from "@/features/resultados";
import type { DadosInicio, ExameDisponivel, ProximoAgendamento } from "../types";
import { useConsultaApi } from "@/hooks/useConsultaApi";

type Lista<T> = { data: T[] };

async function buscarInicio(signal: AbortSignal): Promise<DadosInicio> {
  const [eu, agendamentos, exames, resultados] = await Promise.all([
    api.get<{ nome: string }>("/me", signal),
    api.get<Lista<ProximoAgendamento>>("/me/agendamentos", signal),
    api.get<Lista<ExameDisponivel>>("/me/exames", signal),
    api.get<Lista<ResultadoResumo>>("/me/atendimentos?limit=3", signal),
  ]);
  return {
    primeiroNome: eu.nome.trim().split(/\s+/)[0] ?? "",
    agendamentos: agendamentos.data,
    exames: exames.data,
    resultados: resultados.data,
  };
}

/** Tudo o que a tela Início mostra: nome, próximos agendamentos, exames e 3 últimos resultados. */
export function useInicio() {
  return useConsultaApi("inicio", buscarInicio);
}
