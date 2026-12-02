import { useCallback, useEffect, useState } from "react";
import { api, mensagemDeErro } from "@/lib/api";
import type { DadosPainel, Periodo } from "../types";

/** Indicadores do período (GET /farmacia/painel). Padrão: 30 dias. */
export function usePainel() {
  const [periodo, setPeriodo] = useState<Periodo>("30dias");
  const [dados, setDados] = useState<DadosPainel | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [tentativa, setTentativa] = useState(0);

  useEffect(() => {
    const controle = new AbortController();
    setError(null);
    api
      .get<DadosPainel>(`/farmacia/painel?periodo=${periodo}`, controle.signal)
      .then(setDados)
      .catch((erro: unknown) => {
        if (!controle.signal.aborted) setError(mensagemDeErro(erro));
      });
    return () => controle.abort();
  }, [periodo, tentativa]);

  const recarregar = useCallback(() => setTentativa((n) => n + 1), []);
  const dadosDoPeriodo = dados?.periodo === periodo ? dados : null;

  return { periodo, setPeriodo, dados: dadosDoPeriodo, isLoading: !dadosDoPeriodo && !error, error, recarregar };
}
