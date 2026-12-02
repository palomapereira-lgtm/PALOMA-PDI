import { useCallback, useEffect, useState } from "react";
import { api, mensagemDeErro } from "@/lib/api";
import type { EstadoLoja, Loja } from "../types";

/** Busca os dados públicos da loja (bandeira, logo, unidade, endereço). */
export function useLoja(): EstadoLoja {
  const [loja, setLoja] = useState<Loja | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [tentativa, setTentativa] = useState(0);

  useEffect(() => {
    const controle = new AbortController();
    setIsLoading(true);
    setError(null);
    api
      .get<Loja>("/loja", controle.signal)
      .then((dados) => setLoja(dados))
      .catch((erro: unknown) => {
        if (controle.signal.aborted) return;
        setError(mensagemDeErro(erro));
      })
      .finally(() => {
        if (!controle.signal.aborted) setIsLoading(false);
      });
    return () => controle.abort();
  }, [tentativa]);

  const recarregar = useCallback(() => setTentativa((n) => n + 1), []);

  return { loja, isLoading, error, recarregar };
}
