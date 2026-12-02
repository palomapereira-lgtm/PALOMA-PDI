import { Link } from "react-router";
import { Button } from "@/components/ui/Button";
import { ButtonLink } from "@/components/ui/ButtonLink";
import { StatusBadge } from "@/components/ui/StatusBadge";
import { cn } from "@/lib/cn";
import type { AgendamentoDoDia } from "../types";

type AgendamentoDoHorarioProps = {
  agendamento: AgendamentoDoDia;
  isAtualizando: boolean;
  onFaltou: () => void;
  onCancelar: () => void;
};

/** Paciente, exame e status de um agendamento; se ainda está agendado, as ações do balcão. */
export function AgendamentoDoHorario({ agendamento, isAtualizando, onFaltou, onCancelar }: AgendamentoDoHorarioProps) {
  const { id, data, status, paciente, exame } = agendamento;
  const isCancelado = status === "cancelado";

  return (
    <div className="flex flex-col gap-2 lg:flex-row lg:items-center lg:justify-between">
      <div className="flex min-w-0 flex-wrap items-center gap-x-2 gap-y-1">
        <Link
          to={`/farmaceutico/pacientes/${paciente.id}`}
          className={cn(
            "rounded-sm text-body font-medium text-foreground hover:text-brand",
            "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
            isCancelado && "text-subtle-foreground line-through",
          )}
        >
          {paciente.nome}
        </Link>
        <span className={cn("text-body-sm text-muted-foreground", isCancelado && "line-through")}>· {exame.nome}</span>
        <StatusBadge status={status} />
      </div>
      {status === "agendado" && (
        <div className="flex flex-wrap gap-2">
          <ButtonLink size="sm" to={`/farmaceutico/pacientes/${paciente.id}/atendimentos/novo?agendamento=${id}&data=${data}`}>
            Registrar resultado
          </ButtonLink>
          <Button size="sm" variant="secondary" disabled={isAtualizando} onClick={onFaltou}>
            Faltou
          </Button>
          <Button
            size="sm"
            variant="outline"
            disabled={isAtualizando}
            onClick={onCancelar}
            className="border-destructive text-destructive hover:bg-destructive hover:text-destructive-foreground"
          >
            Cancelar
          </Button>
        </div>
      )}
    </div>
  );
}
