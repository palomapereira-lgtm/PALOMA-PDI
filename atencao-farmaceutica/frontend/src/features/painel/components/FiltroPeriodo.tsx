import { cn } from "@/lib/cn";
import type { Periodo } from "../types";

const OPCOES: { valor: Periodo; rotulo: string }[] = [
  { valor: "hoje", rotulo: "Hoje" },
  { valor: "7dias", rotulo: "7 dias" },
  { valor: "30dias", rotulo: "30 dias" },
  { valor: "mes", rotulo: "Mês atual" },
];

type FiltroPeriodoProps = {
  periodo: Periodo;
  onMudar: (periodo: Periodo) => void;
};

/** Seletor segmentado do período: Hoje, 7 dias, 30 dias, Mês atual. */
export function FiltroPeriodo({ periodo, onMudar }: FiltroPeriodoProps) {
  return (
    <div role="group" aria-label="Período" className="flex flex-wrap gap-1 rounded-lg bg-muted p-1">
      {OPCOES.map(({ valor, rotulo }) => {
        const isAtivo = valor === periodo;
        return (
          <button
            key={valor}
            type="button"
            aria-pressed={isAtivo}
            onClick={() => onMudar(valor)}
            className={cn(
              "min-h-11 rounded-md px-3 text-body-sm font-medium transition-colors",
              "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
              isAtivo ? "bg-card text-brand shadow-sm" : "text-muted-foreground hover:text-foreground",
            )}
          >
            {rotulo}
          </button>
        );
      })}
    </div>
  );
}
