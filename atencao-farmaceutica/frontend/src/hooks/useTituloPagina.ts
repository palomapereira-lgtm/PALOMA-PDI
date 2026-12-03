import { useEffect } from "react";
import { MODO_DEMO } from "@/lib/modoDemo";

// Na demonstração publicada não usamos o nome da rede real.
export const TITULO_APP = MODO_DEMO
  ? "Radar Saúde · Farmácia Demonstração"
  : "Radar Saúde · Farmácia Super Popular";

/** Título da aba: "<Página> · Radar Saúde · Farmácia Super Popular". */
export function useTituloPagina(pagina: string) {
  useEffect(() => {
    document.title = `${pagina} · ${TITULO_APP}`;
  }, [pagina]);
}
