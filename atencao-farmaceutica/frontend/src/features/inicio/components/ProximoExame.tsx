import { CalendarCheck } from "lucide-react";
import { diaSemanaCurto, diaSemanaLongo, formatarData, formatarHora, mesCurto } from "@/lib/formato";
import { CONVITE_PRIMEIRO, SEM_AGENDAMENTOS } from "../passos";
import type { ProximoAgendamento } from "../types";

type ProximoExameProps = {
  agendamento: ProximoAgendamento | null;
  seloPreparo: string | null;
};

const CAIXA = "flex items-center gap-3 rounded-xl border border-primary-foreground/25 bg-primary-foreground/15 px-3.5 py-3";

/** Dentro do bloco azul: "Seu próximo exame" (dia, hora, exame e preparo) ou o convite para o primeiro. */
export function ProximoExame({ agendamento, seloPreparo }: ProximoExameProps) {
  if (!agendamento) {
    return (
      <div className={CAIXA}>
        <CalendarCheck className="size-6 shrink-0" aria-hidden />
        <p className="flex flex-col text-body-sm">
          <span className="font-bold">{SEM_AGENDAMENTOS}</span>
          <span className="opacity-90">{CONVITE_PRIMEIRO}</span>
        </p>
      </div>
    );
  }

  const { data, hora, exame } = agendamento;
  return (
    <div className={CAIXA}>
      <div
        aria-hidden
        className="flex w-13 shrink-0 flex-col items-center rounded-lg bg-card py-1 leading-tight text-brand"
      >
        <span className="text-label">{diaSemanaCurto(data)}</span>
        <span className="text-h3 leading-none font-bold tabular-nums">{data.slice(8, 10)}</span>
        <span className="text-label">{mesCurto(data)}</span>
      </div>
      <p className="flex min-w-0 flex-col">
        <span className="text-body-sm opacity-90">Seu próximo exame</span>
        <span className="sr-only">
          {diaSemanaLongo(data)}, {formatarData(data)}:
        </span>
        <span className="text-body font-bold tabular-nums">
          {exame.nome} · {formatarHora(hora)}
        </span>
        {seloPreparo && <span className="text-body-sm opacity-90">{seloPreparo}</span>}
      </p>
    </div>
  );
}
