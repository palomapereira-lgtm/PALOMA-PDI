import { useCallback, useEffect, useState } from "react";
import { useToast } from "@/components/ui/toastContexto";
import { api, mensagemDeErro } from "@/lib/api";
import type { AgendaDoDia, NovoStatus } from "../types";

const AVISO_POR_STATUS: Record<NovoStatus, string> = {
  nao_compareceu: "Marcado como não compareceu.",
  cancelado: "Agendamento cancelado. Horário liberado.",
};

/** Agenda de um dia (GET /farmacia/agenda) e as ações "Faltou" e "Cancelar". */
export function useAgenda(dia: string) {
  const { mostrar } = useToast();
  const [agenda, setAgenda] = useState<AgendaDoDia | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [tentativa, setTentativa] = useState(0);
  const [idAtualizando, setIdAtualizando] = useState<string | null>(null);

  useEffect(() => {
    const controle = new AbortController();
    setError(null);
    api
      .get<AgendaDoDia>(`/farmacia/agenda?data=${dia}`, controle.signal)
      .then(setAgenda)
      .catch((erro: unknown) => {
        if (!controle.signal.aborted) setError(mensagemDeErro(erro));
      });
    return () => controle.abort();
  }, [dia, tentativa]);

  const recarregar = useCallback(() => setTentativa((n) => n + 1), []);

  async function mudarStatus(id: string, status: NovoStatus) {
    setIdAtualizando(id);
    try {
      await api.patch(`/farmacia/agendamentos/${id}/status`, { status });
      mostrar(AVISO_POR_STATUS[status]);
      recarregar();
    } catch (erro) {
      mostrar(mensagemDeErro(erro, "Não foi possível atualizar."), "erro");
    } finally {
      setIdAtualizando(null);
    }
  }

  // A resposta de outro dia não vale para o dia escolhido: a tela mostra "Carregando…".
  const agendaDoDia = agenda?.data === dia ? agenda : null;

  return {
    agenda: agendaDoDia,
    isLoading: !agendaDoDia && !error,
    error,
    recarregar,
    idAtualizando,
    mudarStatus,
  };
}
