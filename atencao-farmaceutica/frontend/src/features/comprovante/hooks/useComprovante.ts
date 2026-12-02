import { api } from "@/lib/api";
import type { DadosComprovante, OrigemComprovante } from "../types";
import { useConsultaApi } from "@/hooks/useConsultaApi";

const PREFIXO: Record<OrigemComprovante, string> = {
  paciente: "/me/atendimentos",
  farmacia: "/farmacia/atendimentos",
};

/** Dados da Declaração de um atendimento. `isNaoEncontrado` quando a API responde 404. */
export function useComprovante(origem: OrigemComprovante, atendimentoId: string) {
  const caminho = `${PREFIXO[origem]}/${encodeURIComponent(atendimentoId)}/comprovante`;
  const consulta = useConsultaApi(caminho, (signal) => api.get<DadosComprovante>(caminho, signal));
  return { ...consulta, isNaoEncontrado: consulta.status === 404 };
}
