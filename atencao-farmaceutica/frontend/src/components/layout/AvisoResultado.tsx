import { cn } from "@/lib/cn";
import { FRASE_DIAGNOSTICO } from "./AvisoDiagnostico";

export const ORIENTACAO_RESULTADO = "Leve este resultado ao seu médico.";

type AvisoResultadoProps = { className?: string };

/** Frase da RDC 786 + "Leve este resultado ao seu médico." — sempre junto dos resultados do paciente. */
export function AvisoResultado({ className }: AvisoResultadoProps) {
  return (
    <div className={cn("flex flex-col gap-1 rounded-xl bg-muted px-4 py-3", className)}>
      <p className="text-label font-medium text-muted-foreground">{FRASE_DIAGNOSTICO}</p>
      <p className="text-body-sm font-bold text-foreground">{ORIENTACAO_RESULTADO}</p>
    </div>
  );
}
