import { cn } from "@/lib/cn";
import { diaSemanaCurto, diaSemanaLongo, formatarData } from "@/lib/formato";
import type { DiaDisponivel } from "../types";

type SeletorDiaProps = {
  dias: DiaDisponivel[];
  diaSelecionado: string | null;
  onEscolher: (data: string) => void;
};

/** Fileira rolável de dias (dia curto + dd/mm). */
export function SeletorDia({ dias, diaSelecionado, onEscolher }: SeletorDiaProps) {
  return (
    <ul className="-mx-4 flex gap-2 overflow-x-auto px-4 pb-1" aria-label="Dias">
      {dias.map(({ data }) => {
        const isSelecionado = data === diaSelecionado;
        return (
          <li key={data} className="shrink-0">
            <button
              type="button"
              onClick={() => onEscolher(data)}
              aria-pressed={isSelecionado}
              aria-label={`${diaSemanaLongo(data)}, ${formatarData(data)}`}
              className={cn(
                "flex min-h-16 w-16 flex-col items-center justify-center rounded-xl border text-body-sm tabular-nums transition-colors",
                "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
                isSelecionado
                  ? "border-primary bg-primary text-primary-foreground"
                  : "border-border bg-card text-foreground hover:border-primary",
              )}
            >
              <span className="text-label">{diaSemanaCurto(data)}</span>
              <span className="font-bold">
                {data.slice(8, 10)}/{data.slice(5, 7)}
              </span>
            </button>
          </li>
        );
      })}
    </ul>
  );
}
