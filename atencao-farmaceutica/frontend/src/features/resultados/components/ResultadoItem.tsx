import type { ReactNode } from "react";
import { BarraReferencia } from "@/components/ui/BarraReferencia";
import { Card } from "@/components/ui/Card";
import { SeloReferencia } from "@/components/ui/SeloReferencia";
import { formatarData, formatarValor } from "@/lib/formato";
import type { ResultadoResumo } from "../types";

export type ResultadoItemProps = {
  resultado: ResultadoResumo;
  /** Ação extra no pé do cartão (ex.: botão "Ver comprovante"). */
  children?: ReactNode;
};

/**
 * Cartão de resultado: exame, data (Brasília), valor grande com unidade e, quando o exame
 * tem referência, o selo da indicação e a barra da faixa (guia de UX/UI §5).
 */
export function ResultadoItem({ resultado, children }: ResultadoItemProps) {
  const { exame, referencia, indicacao } = resultado;
  return (
    <li className="flex">
      <Card className="flex w-full flex-col gap-3 rounded-2xl p-4 md:p-5">
        <div className="flex items-start justify-between gap-3">
          <span className="flex min-w-0 flex-col gap-0.5">
            <span className="text-body font-bold text-foreground">{exame.nome}</span>
            <span className="text-body-sm text-muted-foreground tabular-nums">
              {formatarData(resultado.realizadoEm)}
            </span>
          </span>
          <span className="flex shrink-0 items-baseline gap-1 whitespace-nowrap">
            <span className="text-h2 leading-none font-bold text-foreground tabular-nums">
              {formatarValor(resultado.valorResultado, exame.casasDecimais)}
            </span>
            <span className="text-body-sm font-medium text-muted-foreground">{exame.unidade}</span>
          </span>
        </div>
        {indicacao && <SeloReferencia indicacao={indicacao} />}
        {referencia && (
          <BarraReferencia
            valor={resultado.valorResultado}
            casasDecimais={exame.casasDecimais}
            unidade={exame.unidade}
            referencia={referencia}
          />
        )}
        {children && <div className="mt-auto flex flex-wrap gap-2 pt-1">{children}</div>}
      </Card>
    </li>
  );
}
