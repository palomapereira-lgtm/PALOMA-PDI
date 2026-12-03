import { ButtonLink } from "@/components/ui/ButtonLink";
import { Card } from "@/components/ui/Card";
import { Selo } from "@/components/ui/Selo";
import { formatarMoeda } from "@/lib/formato";
import type { ExameDisponivel } from "../types";

type CartaoExameProps = { exame: ExameDisponivel };

/** Cartão de exame: categoria, nome, preparo, preço e "Agendar" (carrossel no celular, grade no computador). */
export function CartaoExame({ exame }: CartaoExameProps) {
  return (
    <li className="flex w-3/4 max-w-72 shrink-0 snap-start md:w-auto md:max-w-none">
      <Card className="flex w-full flex-col gap-1.5 rounded-2xl p-4 md:p-5">
        <span className="text-label text-muted-foreground">{exame.categoria}</span>
        <span className="text-lg font-bold text-foreground">{exame.nome}</span>
        {exame.seloPreparo && <Selo className="self-start">{exame.seloPreparo}</Selo>}
        <div className="mt-auto flex items-center justify-between gap-2 pt-2">
          <span className="text-body font-bold whitespace-nowrap text-foreground tabular-nums">
            {formatarMoeda(exame.precoPadrao)}
          </span>
          <ButtonLink
            to={`/agendar?exame=${encodeURIComponent(exame.id)}`}
            size="sm"
            className="rounded-lg px-4 font-bold"
            aria-label={`Agendar ${exame.nome}`}
          >
            Agendar
          </ButtonLink>
        </div>
      </Card>
    </li>
  );
}
