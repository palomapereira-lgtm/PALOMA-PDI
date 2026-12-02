import { Check } from "lucide-react";
import type { Database } from "@/integrations/supabase/types";

type Status = Database["public"]["Enums"]["agendamento_status"];

const estilos: Record<Status, { label: string; cls: string }> = {
  agendado: { label: "Agendado", cls: "bg-secondary text-secondary-foreground" },
  realizado: { label: "Realizado", cls: "bg-muted text-foreground" },
  nao_compareceu: { label: "Não compareceu", cls: "bg-warning-bg text-warning-fg" },
  cancelado: { label: "Cancelado", cls: "bg-muted text-subtle-foreground line-through" },
};

export function StatusBadge({ status }: { status: Status }) {
  const s = estilos[status];
  return (
    <span className={`inline-flex items-center gap-1 rounded-full px-3 py-1 text-label font-medium ${s.cls}`}>
      {status === "realizado" && <Check className="size-3.5" aria-hidden />}
      {s.label}
    </span>
  );
}
