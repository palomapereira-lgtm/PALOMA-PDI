import type { ReactNode } from "react";
import { Card } from "@/components/ui/Card";
import { formatarData, formatarValor } from "@/lib/formato";
import type { ResultadoResumo } from "../types";

export type ResultadoItemProps = {
  resultado: ResultadoResumo;
  /** Ação extra no fim da linha (ex.: botão "Ver comprovante"). */
  children?: ReactNode;
};

/** Linha de resultado: exame, data (Brasília) e valor com as casas do exame + unidade. */
export function ResultadoItem({ resultado, children }: ResultadoItemProps) {
  const { exame } = resultado;
  return (
    <li>
      <Card className="flex flex-wrap items-center justify-between gap-2 p-4">
        <span className="flex min-w-0 flex-col">
          <span className="text-body font-medium text-foreground">{exame.nome}</span>
          <span className="text-body-sm text-muted-foreground">{formatarData(resultado.realizadoEm)}</span>
        </span>
        <span className="text-h3 text-foreground">
          {formatarValor(resultado.valorResultado, exame.casasDecimais)} {exame.unidade}
        </span>
        {children}
      </Card>
    </li>
  );
}
