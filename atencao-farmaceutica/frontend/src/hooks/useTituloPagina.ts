import { useEffect } from "react";

export const TITULO_APP = "Radar Saúde · Farmácia Super Popular";

/** Título da aba: "<Página> · Radar Saúde · Farmácia Super Popular". */
export function useTituloPagina(pagina: string) {
  useEffect(() => {
    document.title = `${pagina} · ${TITULO_APP}`;
  }, [pagina]);
}
