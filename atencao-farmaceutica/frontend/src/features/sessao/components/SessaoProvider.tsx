import type { ReactNode } from "react";
import { useEstadoSessao } from "../hooks/useEstadoSessao";
import { SessaoContext } from "../hooks/sessaoContexto";

type SessaoProviderProps = { children: ReactNode };

/** Guarda quem está logado para o app inteiro. Precisa ficar dentro do roteador. */
export function SessaoProvider({ children }: SessaoProviderProps) {
  const estado = useEstadoSessao();
  return <SessaoContext.Provider value={estado}>{children}</SessaoContext.Provider>;
}
