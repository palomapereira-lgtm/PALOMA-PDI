import { Check } from "lucide-react";
import { cn } from "@/lib/cn";

export type StatusAgendamento = "agendado" | "realizado" | "nao_compareceu" | "cancelado";

const estiloPorStatus: Record<StatusAgendamento, { rotulo: string; classes: string }> = {
  agendado: { rotulo: "Agendado", classes: "bg-secondary text-secondary-foreground" },
  realizado: { rotulo: "Realizado", classes: "bg-muted text-foreground" },
  nao_compareceu: { rotulo: "Não compareceu", classes: "bg-warning text-warning-foreground" },
  cancelado: { rotulo: "Cancelado", classes: "bg-muted text-subtle-foreground line-through" },
};

type StatusBadgeProps = {
  status: StatusAgendamento;
  className?: string;
};

export function StatusBadge({ status, className }: StatusBadgeProps) {
  const estilo = estiloPorStatus[status];
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1 rounded-full px-3 py-1 text-label font-medium whitespace-nowrap",
        estilo.classes,
        className,
      )}
    >
      {status === "realizado" && <Check className="size-3.5" aria-hidden />}
      {estilo.rotulo}
    </span>
  );
}
