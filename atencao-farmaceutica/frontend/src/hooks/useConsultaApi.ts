import { useCallback, useEffect, useRef, useState } from "react";
import { ApiError, mensagemDeErro } from "@/lib/api";

type Resposta<T> = { chave: string; data: T | null; error: string | null; status: number | null };

export type ConsultaApi<T> = {
  data: T | null;
  isLoading: boolean;
  error: string | null;
  /** Status HTTP do erro (ex.: 404), quando houver. */
  status: number | null;
  recarregar: () => void;
};

/**
 * Busca um dado da API sempre que `chave` muda (`null` = ainda não buscar) e devolve
 * `{ data, isLoading, error }`. Cancela a busca anterior e ignora respostas antigas.
 */
export function useConsultaApi<T>(chave: string | null, buscar: (signal: AbortSignal) => Promise<T>): ConsultaApi<T> {
  const buscarRef = useRef(buscar);
  useEffect(() => {
    buscarRef.current = buscar;
  });

  const [versao, setVersao] = useState(0);
  const [resposta, setResposta] = useState<Resposta<T> | null>(null);
  const chaveAtual = chave === null ? null : `${chave}#${versao}`;

  useEffect(() => {
    if (chaveAtual === null) return;
    const controle = new AbortController();
    buscarRef.current(controle.signal).then(
      (data) => setResposta({ chave: chaveAtual, data, error: null, status: null }),
      (erro: unknown) => {
        if (controle.signal.aborted) return;
        setResposta({
          chave: chaveAtual,
          data: null,
          error: mensagemDeErro(erro),
          status: erro instanceof ApiError ? erro.status : null,
        });
      },
    );
    return () => controle.abort();
  }, [chaveAtual]);

  const recarregar = useCallback(() => setVersao((n) => n + 1), []);
  const atual = resposta?.chave === chaveAtual ? resposta : null;

  return {
    data: atual?.data ?? null,
    isLoading: chaveAtual !== null && atual === null,
    error: atual?.error ?? null,
    status: atual?.status ?? null,
    recarregar,
  };
}
