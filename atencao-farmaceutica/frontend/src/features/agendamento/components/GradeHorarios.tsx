import { cn } from "@/lib/cn";

type GradeHorariosProps = {
  horarios: string[];
  horaSelecionada: string | null;
  onEscolher: (hora: string) => void;
};

/** Grade de horários livres (3 colunas no celular, 5 a partir de telas médias). */
export function GradeHorarios({ horarios, horaSelecionada, onEscolher }: GradeHorariosProps) {
  return (
    <ul className="grid grid-cols-3 gap-2 sm:grid-cols-5" aria-label="Horários livres">
      {horarios.map((hora) => {
        const isSelecionado = hora === horaSelecionada;
        return (
          <li key={hora}>
            <button
              type="button"
              onClick={() => onEscolher(hora)}
              aria-pressed={isSelecionado}
              className={cn(
                "min-h-12 w-full rounded-xl border text-body font-medium tabular-nums transition-colors",
                "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
                isSelecionado
                  ? "border-primary bg-primary text-primary-foreground"
                  : "border-border bg-card text-foreground hover:border-primary",
              )}
            >
              {hora}
            </button>
          </li>
        );
      })}
    </ul>
  );
}
