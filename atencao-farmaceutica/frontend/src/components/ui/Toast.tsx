import { CircleAlert, CircleCheck, Info, X } from "lucide-react";
import { useCallback, useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import { cn } from "@/lib/cn";
import { ToastContext, type TipoToast } from "./toastContexto";

type AvisoToast = { id: number; mensagem: string; tipo: TipoToast };

const DURACAO_MS = 4000;

const iconePorTipo = { sucesso: CircleCheck, erro: CircleAlert, info: Info } as const;
const classesPorTipo: Record<TipoToast, string> = {
  sucesso: "text-brand",
  erro: "text-destructive",
  info: "text-muted-foreground",
};

type ToastProviderProps = { children: ReactNode };

/** Fila de avisos rápidos (substitui o sonner do Lovable). */
export function ToastProvider({ children }: ToastProviderProps) {
  const [avisos, setAvisos] = useState<AvisoToast[]>([]);
  const proximoId = useRef(1);
  const temporizadores = useRef(new Map<number, number>());

  const fechar = useCallback((id: number) => {
    setAvisos((atuais) => atuais.filter((aviso) => aviso.id !== id));
    const temporizador = temporizadores.current.get(id);
    if (temporizador) window.clearTimeout(temporizador);
    temporizadores.current.delete(id);
  }, []);

  const mostrar = useCallback(
    (mensagem: string, tipo: TipoToast = "sucesso") => {
      const id = proximoId.current++;
      setAvisos((atuais) => [...atuais.slice(-2), { id, mensagem, tipo }]);
      temporizadores.current.set(
        id,
        window.setTimeout(() => fechar(id), DURACAO_MS),
      );
    },
    [fechar],
  );

  useEffect(() => {
    const mapa = temporizadores.current;
    return () => {
      for (const temporizador of mapa.values()) window.clearTimeout(temporizador);
      mapa.clear();
    };
  }, []);

  const valor = useMemo(() => ({ mostrar }), [mostrar]);

  return (
    <ToastContext.Provider value={valor}>
      {children}
      <div
        aria-live="polite"
        className="pointer-events-none fixed inset-x-0 bottom-20 z-[70] flex flex-col items-center gap-2 px-4 md:bottom-6 md:items-end"
        data-nao-imprimir
      >
        {avisos.map((aviso) => {
          const Icone = iconePorTipo[aviso.tipo];
          return (
            <div
              key={aviso.id}
              role={aviso.tipo === "erro" ? "alert" : "status"}
              className="pointer-events-auto flex w-full max-w-sm items-center gap-3 rounded-lg border border-border bg-card px-4 py-3 text-body-sm text-foreground shadow-card"
            >
              <Icone className={cn("size-5 shrink-0", classesPorTipo[aviso.tipo])} aria-hidden />
              <span className="min-w-0 flex-1">{aviso.mensagem}</span>
              <button
                type="button"
                onClick={() => fechar(aviso.id)}
                aria-label="Fechar aviso"
                className="-my-2 -mr-2 inline-flex size-11 shrink-0 items-center justify-center rounded-md text-muted-foreground hover:bg-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
              >
                <X className="size-4" aria-hidden />
              </button>
            </div>
          );
        })}
      </div>
    </ToastContext.Provider>
  );
}
