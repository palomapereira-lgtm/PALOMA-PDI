import { createContext, useContext } from "react";
import type { EstadoLoja } from "../types";

export const LojaContext = createContext<EstadoLoja | null>(null);

/** Dados da loja compartilhados pelo app (moldura de login, cabeçalhos, rodapés). */
export function useLojaAtual(): EstadoLoja {
  const contexto = useContext(LojaContext);
  if (!contexto) throw new Error("useLojaAtual precisa estar dentro de <LojaProvider>.");
  return contexto;
}
