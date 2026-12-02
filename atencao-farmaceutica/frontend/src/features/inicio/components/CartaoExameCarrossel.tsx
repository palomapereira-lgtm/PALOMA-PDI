import { ButtonLink } from "@/components/ui/ButtonLink";
import { Card } from "@/components/ui/Card";
import { Selo } from "@/components/ui/Selo";
import { cn } from "@/lib/cn";
import { formatarMoeda } from "@/lib/formato";
import type { ExameDisponivel } from "../types";

type CartaoExameCarrosselProps = {
  exame: ExameDisponivel;
  /** Com mais de um exame o cartão ocupa 80% da largura, para mostrar que há mais ao lado. */
  isParcial: boolean;
};

/** Cartão de exame do carrossel do celular. */
export function CartaoExameCarrossel({ exame, isParcial }: CartaoExameCarrosselProps) {
  return (
    <li className={cn("flex shrink-0 snap-start", isParcial ? "w-4/5" : "w-full")}>
      <Card className="flex w-full flex-col gap-2 p-4">
        <span className="text-label text-muted-foreground">{exame.categoria}</span>
        <span className="text-body font-bold text-foreground">{exame.nome}</span>
        <div className="flex flex-wrap items-center gap-2">
          {exame.seloPreparo && <Selo>{exame.seloPreparo}</Selo>}
          <span className="text-body font-medium text-foreground">{formatarMoeda(exame.precoPadrao)}</span>
        </div>
        <ButtonLink
          to={`/agendar?exame=${encodeURIComponent(exame.id)}`}
          size="sm"
          className="mt-1"
          aria-label={`Agendar ${exame.nome}`}
        >
          Agendar
        </ButtonLink>
      </Card>
    </li>
  );
}
