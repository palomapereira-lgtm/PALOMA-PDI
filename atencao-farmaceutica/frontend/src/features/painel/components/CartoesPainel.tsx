import { Card } from "@/components/ui/Card";
import { formatarMoeda } from "@/lib/formato";
import type { DadosPainel } from "../types";

type CartoesPainelProps = {
  dados: DadosPainel | null;
};

/** Os 6 indicadores do período ("…" enquanto carrega). */
export function CartoesPainel({ dados }: CartoesPainelProps) {
  const cartoes = [
    { rotulo: "Exames realizados", valor: dados && String(dados.examesRealizados) },
    { rotulo: "Faturamento", valor: dados && formatarMoeda(dados.faturamento) },
    { rotulo: "Ticket médio", valor: dados && formatarMoeda(dados.ticketMedio) },
    { rotulo: "Pacientes atendidos", valor: dados && String(dados.pacientesAtendidos) },
    { rotulo: "Agendamentos", valor: dados && String(dados.agendamentos) },
    {
      rotulo: "Comparecimento",
      valor: dados && (dados.comparecimento === null ? "—" : `${dados.comparecimento}%`),
    },
  ];
  return (
    <dl className="grid grid-cols-2 gap-3 lg:grid-cols-3">
      {cartoes.map(({ rotulo, valor }) => (
        <Card key={rotulo} className="flex min-w-0 flex-col gap-1 p-4">
          <dt className="text-label text-muted-foreground">{rotulo}</dt>
          <dd className="text-h2 break-words text-foreground">{valor ?? "…"}</dd>
        </Card>
      ))}
    </dl>
  );
}
