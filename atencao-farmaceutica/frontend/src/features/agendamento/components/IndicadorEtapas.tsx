import { cn } from "@/lib/cn";
import type { Etapa } from "../types";

const ETAPAS = ["Exame", "Dia e horário", "Confirmar"] as const;

type IndicadorEtapasProps = { etapa: Etapa };

/** "1. Exame · 2. Dia e horário · 3. Confirmar", com barrinhas azuis até a etapa atual. */
export function IndicadorEtapas({ etapa }: IndicadorEtapasProps) {
  return (
    <ol className="grid grid-cols-3 gap-2" aria-label="Etapas">
      {ETAPAS.map((titulo, indice) => {
        const numero = indice + 1;
        const isAtual = numero === etapa;
        return (
          <li key={titulo} className="flex flex-col gap-1" aria-current={isAtual ? "step" : undefined}>
            <span aria-hidden className={cn("h-1.5 rounded-full", numero <= etapa ? "bg-brand" : "bg-muted")} />
            <span className={cn("text-label", isAtual ? "font-medium text-brand" : "text-muted-foreground")}>
              {numero}. {titulo}
            </span>
          </li>
        );
      })}
    </ol>
  );
}
