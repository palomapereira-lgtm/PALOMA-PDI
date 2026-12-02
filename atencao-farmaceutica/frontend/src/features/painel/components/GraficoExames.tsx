import { Bar, BarChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import { Card } from "@/components/ui/Card";
import type { DadosPainel } from "../types";

type GraficoExamesProps = {
  grafico: DadosPainel["grafico"];
};

const COR_MARCA = "var(--color-brand)";
const ESTILO_EIXO = { fontSize: 12, fill: "var(--color-muted-foreground)" };

function diaMes(data: string): string {
  return `${data.slice(8, 10)}/${data.slice(5, 7)}`;
}

/** "Exames realizados por dia" (Hoje, 7 dias) ou "por semana" (30 dias, Mês atual). */
export function GraficoExames({ grafico }: GraficoExamesProps) {
  const isPorSemana = grafico.agrupamento === "semana";
  const barras = grafico.barras.map((barra) => ({ rotulo: diaMes(barra.inicio), exames: barra.exames }));
  const titulo = `Exames realizados por ${isPorSemana ? "semana" : "dia"}`;
  const descricao = barras
    .map((barra) => `${isPorSemana ? "Semana de " : ""}${barra.rotulo}: ${barra.exames}`)
    .join("; ");

  return (
    <Card className="flex flex-col gap-3 p-5">
      <h2 className="text-h3 text-foreground">{titulo}</h2>
      <div className="h-64 w-full" role="img" aria-label={`${titulo}. ${descricao}`}>
        <ResponsiveContainer width="100%" height="100%">
          <BarChart data={barras} margin={{ top: 8, right: 8, left: -20, bottom: 0 }}>
            <CartesianGrid stroke="var(--color-border)" strokeDasharray="3 3" vertical={false} />
            <XAxis dataKey="rotulo" tick={ESTILO_EIXO} />
            <YAxis allowDecimals={false} tick={ESTILO_EIXO} />
            <Tooltip
              cursor={{ fill: "var(--color-muted)" }}
              formatter={(valor) => [valor, "Exames"]}
              labelFormatter={(rotulo) => (isPorSemana ? `Semana de ${String(rotulo)}` : String(rotulo))}
            />
            <Bar dataKey="exames" fill={COR_MARCA} radius={[4, 4, 0, 0]} isAnimationActive={false} />
          </BarChart>
        </ResponsiveContainer>
      </div>
    </Card>
  );
}
