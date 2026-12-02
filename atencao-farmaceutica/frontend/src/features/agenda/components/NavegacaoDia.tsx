import { ChevronLeft, ChevronRight } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { somarDias } from "@/lib/formato";

type NavegacaoDiaProps = {
  dia: string;
  hoje: string;
  onMudarDia: (dia: string) => void;
};

/** "<", "Hoje", ">" e o campo de data da Agenda. */
export function NavegacaoDia({ dia, hoje, onMudarDia }: NavegacaoDiaProps) {
  const isHoje = dia === hoje;
  return (
    <div className="flex flex-wrap items-center gap-2">
      <Button variant="secondary" size="icon" aria-label="Dia anterior" onClick={() => onMudarDia(somarDias(dia, -1))}>
        <ChevronLeft className="size-5" aria-hidden />
      </Button>
      <Button
        variant={isHoje ? "primary" : "secondary"}
        size="sm"
        aria-pressed={isHoje}
        onClick={() => onMudarDia(hoje)}
      >
        Hoje
      </Button>
      <Button variant="secondary" size="icon" aria-label="Próximo dia" onClick={() => onMudarDia(somarDias(dia, 1))}>
        <ChevronRight className="size-5" aria-hidden />
      </Button>
      <input
        type="date"
        aria-label="Escolher data"
        value={dia}
        onChange={(evento) => evento.target.value && onMudarDia(evento.target.value)}
        className="min-h-11 min-w-0 rounded-md border border-input bg-card px-2 text-body-sm text-foreground outline-none focus:border-primary focus:ring-2 focus:ring-highlight"
      />
    </div>
  );
}
