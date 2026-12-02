import { useCallback, useEffect, useState } from "react";
import { api, mensagemDeErro } from "@/lib/api";
import type { ListaDePacientes } from "../types";

const ESPERA_DIGITACAO_MS = 250;

/** Lista de pacientes com busca por nome ou CPF (feita pela API, sem acento e sem maiúsculas). */
export function usePacientes() {
  const [busca, setBusca] = useState("");
  const [buscaAplicada, setBuscaAplicada] = useState("");
  const [lista, setLista] = useState<ListaDePacientes | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [tentativa, setTentativa] = useState(0);

  useEffect(() => {
    const temporizador = window.setTimeout(() => setBuscaAplicada(busca.trim()), ESPERA_DIGITACAO_MS);
    return () => window.clearTimeout(temporizador);
  }, [busca]);

  useEffect(() => {
    const controle = new AbortController();
    setIsLoading(true);
    setError(null);
    const parametros = new URLSearchParams({ busca: buscaAplicada, page: "1", pageSize: "100" });
    api
      .get<ListaDePacientes>(`/farmacia/pacientes?${parametros.toString()}`, controle.signal)
      .then(setLista)
      .catch((erro: unknown) => {
        if (!controle.signal.aborted) setError(mensagemDeErro(erro));
      })
      .finally(() => {
        if (!controle.signal.aborted) setIsLoading(false);
      });
    return () => controle.abort();
  }, [buscaAplicada, tentativa]);

  const recarregar = useCallback(() => setTentativa((n) => n + 1), []);

  return { busca, setBusca, pacientes: lista?.data ?? null, total: lista?.meta.total ?? 0, isLoading, error, recarregar };
}
