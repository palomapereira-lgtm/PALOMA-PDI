import { Card } from "@/components/ui/Card";
import { StatusBadge } from "@/components/ui/StatusBadge";
import { diaSemanaCurto, formatarData, formatarHora, mesCurto } from "@/lib/formato";
import type { ProximoAgendamento } from "../types";

type CartaoAgendamentoProps = {
  agendamento: ProximoAgendamento;
  unidade: string;
};

/** Cartão de um agendamento: bloco do dia, exame e hora, unidade, status e orientação de preparo. */
export function CartaoAgendamento({ agendamento, unidade }: CartaoAgendamentoProps) {
  const { data, hora, status, exame } = agendamento;
  return (
    <Card className="flex flex-col gap-3 p-4">
      <div className="flex items-center gap-3">
        <div className="flex w-14 shrink-0 flex-col items-center rounded-lg bg-secondary py-2 text-secondary-foreground">
          <span className="text-label">{diaSemanaCurto(data)}</span>
          <span className="text-h3 leading-none font-bold">{data.slice(8, 10)}</span>
          <span className="text-label">{mesCurto(data)}</span>
        </div>
        <div className="flex min-w-0 flex-1 flex-col gap-1">
          <span className="text-body font-medium text-foreground">
            {exame.nome} · {formatarHora(hora)}
          </span>
          <span className="text-body-sm text-muted-foreground">
            {unidade ? `${unidade} · ` : ""}
            {formatarData(data)}
          </span>
        </div>
        <StatusBadge status={status} />
      </div>
      {exame.orientacao && (
        <p className="rounded-md bg-muted px-3 py-2 text-body-sm text-muted-foreground">{exame.orientacao}</p>
      )}
    </Card>
  );
}
