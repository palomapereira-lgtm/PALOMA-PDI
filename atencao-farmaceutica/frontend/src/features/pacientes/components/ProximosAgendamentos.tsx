import { Card } from "@/components/ui/Card";
import { StatusBadge } from "@/components/ui/StatusBadge";
import { formatarData, formatarHora } from "@/lib/formato";
import type { ProximoAgendamento } from "../types";

type ProximosAgendamentosProps = {
  agendamentos: ProximoAgendamento[];
};

/** "Próximos agendamentos": "dd/mm/aaaa · HH:mm · <exame>" + selo. */
export function ProximosAgendamentos({ agendamentos }: ProximosAgendamentosProps) {
  return (
    <section className="flex flex-col gap-2" aria-labelledby="titulo-proximos">
      <h2 id="titulo-proximos" className="text-h3 text-foreground">
        Próximos agendamentos
      </h2>
      {agendamentos.length === 0 ? (
        <p className="text-body-sm text-muted-foreground">Nenhum agendamento futuro.</p>
      ) : (
        <ul className="flex flex-col gap-2">
          {agendamentos.map((agendamento) => (
            <li key={agendamento.id}>
              <Card className="flex flex-wrap items-center justify-between gap-2 p-4">
                <span className="text-body text-foreground">
                  {formatarData(agendamento.data)} · {formatarHora(agendamento.hora)} · {agendamento.exame.nome}
                </span>
                <StatusBadge status={agendamento.status} />
              </Card>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
