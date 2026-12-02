import { createContext, useContext } from "react";

export type TipoToast = "sucesso" | "erro" | "info";

export type ToastContexto = {
  mostrar: (mensagem: string, tipo?: TipoToast) => void;
};

export const ToastContext = createContext<ToastContexto | null>(null);

/** Mostra um aviso rápido no canto da tela: `const { mostrar } = useToast(); mostrar("Link copiado.")`. */
export function useToast(): ToastContexto {
  const contexto = useContext(ToastContext);
  if (!contexto) throw new Error("useToast precisa estar dentro de <ToastProvider>.");
  return contexto;
}
