import { api } from "@/lib/api";
import type { ResultadoResumo } from "../types";
import { useConsultaApi } from "@/hooks/useConsultaApi";

/** Todos os resultados do paciente logado, do mais recente para o mais antigo. */
export function useMeusResultados() {
  return useConsultaApi("meus-resultados", (signal) =>
    api.get<{ data: ResultadoResumo[] }>("/me/atendimentos", signal).then((r) => r.data),
  );
}
