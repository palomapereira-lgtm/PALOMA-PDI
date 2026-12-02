import { CartesianGrid, Line, LineChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import { Card } from "@/components/ui/Card";
import { formatarData, formatarValor } from "@/lib/formato";
import type { SerieDeExame } from "../types";

type GraficoEvolucaoProps = {
  serie: SerieDeExame;
  casasDecimais: number;
};

const COR_MARCA = "var(--color-brand)";
const ESTILO_EIXO = { fontSize: 12, fill: "var(--color-muted-foreground)" };

/** "Evolução · <exame> (<unidade>)": linha na cor da marca, um ponto por resultado. */
export function GraficoEvolucao({ serie, casasDecimais }: GraficoEvolucaoProps) {
  const { exame } = serie;
  const pontos = serie.pontos.map((ponto) => ({
    data: formatarData(ponto.realizadoEm).replace(/\/(\d{2})(\d{2})$/, "/$2"),
    valor: Number(ponto.valor),
  }));
  const descricao = serie.pontos
    .map((ponto) => `${formatarData(ponto.realizadoEm)}: ${formatarValor(ponto.valor, casasDecimais)} ${exame.unidade}`)
    .join("; ");

  return (
    <Card className="flex flex-col gap-3 p-5">
      <h2 className="text-h3 text-foreground">
        Evolução · {exame.nome} ({exame.unidade})
      </h2>
      <div className="h-56 w-full" role="img" aria-label={`Evolução de ${exame.nome}. ${descricao}`}>
        <ResponsiveContainer width="100%" height="100%">
          <LineChart data={pontos} margin={{ top: 8, right: 12, left: -12, bottom: 0 }}>
            <CartesianGrid stroke="var(--color-border)" strokeDasharray="3 3" />
            <XAxis dataKey="data" tick={ESTILO_EIXO} />
            <YAxis tick={ESTILO_EIXO} />
            <Tooltip
              formatter={(valor) => [`${formatarValor(Number(valor), casasDecimais)} ${exame.unidade}`, exame.nome]}
            />
            <Line
              type="monotone"
              dataKey="valor"
              stroke={COR_MARCA}
              strokeWidth={2}
              dot={{ r: 4, fill: COR_MARCA }}
              isAnimationActive={false}
            />
          </LineChart>
        </ResponsiveContainer>
      </div>
    </Card>
  );
}
