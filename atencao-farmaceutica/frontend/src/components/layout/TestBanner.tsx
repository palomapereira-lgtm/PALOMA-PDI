import { TriangleAlert } from "lucide-react";

/** Faixa fixa no topo de todas as telas. */
export function TestBanner() {
  return (
    <div
      role="note"
      data-nao-imprimir
      className="sticky top-0 z-50 flex h-7 items-center justify-center gap-2 bg-warning px-4 text-label font-medium text-warning-foreground"
    >
      <TriangleAlert className="size-3.5 shrink-0" aria-hidden />
      <span>Versão de teste — dados fictícios</span>
    </div>
  );
}
