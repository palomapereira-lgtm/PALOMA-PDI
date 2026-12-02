import { createContext, useContext } from "react";
import type { EstadoSessao } from "../types";

export const SessaoContext = createContext<EstadoSessao | null>(null);

/** Quem está logado agora, e as ações `recarregar` e `sair`. */
export function useSessao(): EstadoSessao {
  const contexto = useContext(SessaoContext);
  if (!contexto) throw new Error("useSessao precisa estar dentro de <SessaoProvider>.");
  return contexto;
}
