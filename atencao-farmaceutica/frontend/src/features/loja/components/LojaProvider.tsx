import type { ReactNode } from "react";
import { useLoja } from "../hooks/useLoja";
import { LojaContext } from "../hooks/lojaContexto";

type LojaProviderProps = { children: ReactNode };

/** Busca a loja uma vez e entrega para quem estiver dentro. */
export function LojaProvider({ children }: LojaProviderProps) {
  const estado = useLoja();
  return <LojaContext.Provider value={estado}>{children}</LojaContext.Provider>;
}
