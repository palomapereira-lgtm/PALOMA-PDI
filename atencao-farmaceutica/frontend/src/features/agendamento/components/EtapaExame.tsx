import { ChevronRight } from "lucide-react";
import { Selo } from "@/components/ui/Selo";
import { Carregando } from "@/components/ui/Carregando";
import { cn } from "@/lib/cn";
import { formatarMoeda } from "@/lib/formato";
import type { ExameAgendavel } from "../types";
import { ErroAoCarregar } from "@/components/ui/ErroAoCarregar";

type EtapaExameProps = {
  exames: ExameAgendavel[] | null;
  isLoading: boolean;
  error: string | null;
  exameId: string | null;
  onTentarDeNovo: () => void;
  onEscolher: (id: string) => void;
};

/** Etapa 1 — "Qual exame?": clicar num exame escolhe e avança. */
export function EtapaExame({ exames, isLoading, error, exameId, onTentarDeNovo, onEscolher }: EtapaExameProps) {
  function renderizarLista() {
    if (isLoading) return <Carregando />;
    if (error) return <ErroAoCarregar mensagem={error} onTentarDeNovo={onTentarDeNovo} />;
    if (!exames || exames.length === 0) {
      return <p className="text-body-sm text-muted-foreground">Nenhum exame disponível no momento.</p>;
    }
    return (
      <ul className="grid gap-3 sm:grid-cols-3">
        {exames.map((exame) => (
          <li key={exame.id} className="flex">
            <button
              type="button"
              onClick={() => onEscolher(exame.id)}
              aria-pressed={exame.id === exameId}
              className={cn(
                "flex w-full flex-col gap-1.5 rounded-2xl border bg-card p-4 text-left shadow-card transition-colors",
                "hover:border-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
                exame.id === exameId ? "border-primary ring-2 ring-highlight" : "border-border",
              )}
            >
              <span className="text-label text-muted-foreground">{exame.categoria}</span>
              <span className="text-lg font-bold text-foreground">{exame.nome}</span>
              {exame.seloPreparo && <Selo className="self-start">{exame.seloPreparo}</Selo>}
              <span className="mt-auto flex w-full items-center justify-between gap-2 pt-2">
                <span className="text-body font-bold whitespace-nowrap text-foreground tabular-nums">
                  {formatarMoeda(exame.precoPadrao)}
                </span>
                <ChevronRight className="size-5 shrink-0 text-brand" aria-hidden />
              </span>
            </button>
          </li>
        ))}
      </ul>
    );
  }

  return (
    <section className="flex flex-col gap-3" aria-labelledby="etapa-exame-titulo">
      <h2 id="etapa-exame-titulo" tabIndex={-1} className="text-h3 font-bold text-balance text-foreground outline-none">
        Qual exame?
      </h2>
      {renderizarLista()}
    </section>
  );
}
