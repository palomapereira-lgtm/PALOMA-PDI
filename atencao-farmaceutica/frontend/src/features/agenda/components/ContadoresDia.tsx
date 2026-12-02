import { Card } from "@/components/ui/Card";
import type { AgendaDoDia } from "../types";

type ContadoresDiaProps = {
  contadores: AgendaDoDia["contadores"] | null;
};

/** Os 3 números do dia: Agendados, Realizados, Não compareceram ("…" enquanto carrega). */
export function ContadoresDia({ contadores }: ContadoresDiaProps) {
  const itens = [
    { rotulo: "Agendados", valor: contadores?.agendados },
    { rotulo: "Realizados", valor: contadores?.realizados },
    { rotulo: "Não compareceram", valor: contadores?.naoCompareceram },
  ];
  return (
    <dl className="grid grid-cols-3 gap-3">
      {itens.map(({ rotulo, valor }) => (
        <Card key={rotulo} className="flex min-w-0 flex-col gap-1 p-3 sm:p-4">
          <dt className="text-label break-words text-muted-foreground">{rotulo}</dt>
          <dd className="text-h2 text-foreground">{valor ?? "…"}</dd>
        </Card>
      ))}
    </dl>
  );
}
