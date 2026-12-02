import { HORARIOS } from "@/lib/formato";
import { Card } from "@/components/ui/Card";
import type { AgendamentoDoDia } from "../types";
import { AgendamentoDoHorario } from "./AgendamentoDoHorario";

type GradeHorariosProps = {
  agendamentos: AgendamentoDoDia[];
  idAtualizando: string | null;
  onFaltou: (id: string) => void;
  onCancelar: (id: string) => void;
};

/** Os 20 horários do dia (08:00–17:30). Horário sem agendamento ativo mostra "Livre". */
export function GradeHorarios({ agendamentos, idAtualizando, onFaltou, onCancelar }: GradeHorariosProps) {
  return (
    <Card className="p-0">
      <ul className="divide-y divide-border">
        {HORARIOS.map((horario) => {
          const doHorario = agendamentos.filter((agendamento) => agendamento.hora.slice(0, 5) === horario);
          const isLivre = doHorario.every((agendamento) => agendamento.status === "cancelado");
          return (
            <li key={horario} className="flex gap-4 px-4 py-3">
              <span className="w-12 shrink-0 pt-1 text-body font-medium text-foreground">{horario}</span>
              <div className="flex min-w-0 flex-1 flex-col gap-3">
                {doHorario.map((agendamento) => (
                  <AgendamentoDoHorario
                    key={agendamento.id}
                    agendamento={agendamento}
                    isAtualizando={idAtualizando === agendamento.id}
                    onFaltou={() => onFaltou(agendamento.id)}
                    onCancelar={() => onCancelar(agendamento.id)}
                  />
                ))}
                {isLivre && <span className="pt-1 text-body-sm text-subtle-foreground">Livre</span>}
              </div>
            </li>
          );
        })}
      </ul>
    </Card>
  );
}
