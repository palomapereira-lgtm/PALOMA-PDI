import { ButtonLink } from "@/components/ui/ButtonLink";
import { Card } from "@/components/ui/Card";
import { Selo } from "@/components/ui/Selo";
import { formatarMoeda } from "@/lib/formato";
import type { ExameDisponivel } from "../types";

type LinhaExameProps = { exame: ExameDisponivel };

/** Linha de exame da tela Início no computador. */
export function LinhaExame({ exame }: LinhaExameProps) {
  return (
    <li>
      <Card className="flex items-center gap-6 p-5">
        <div className="flex min-w-0 flex-1 flex-col gap-1">
          <span className="text-label text-muted-foreground">{exame.categoria}</span>
          <span className="text-h3 text-foreground">{exame.nome}</span>
          {exame.descricao && <span className="text-body-sm text-muted-foreground">{exame.descricao}</span>}
        </div>
        {exame.seloPreparo && <Selo>{exame.seloPreparo}</Selo>}
        <span className="text-h3 whitespace-nowrap text-foreground">{formatarMoeda(exame.precoPadrao)}</span>
        <ButtonLink
          to={`/agendar?exame=${encodeURIComponent(exame.id)}`}
          size="sm"
          className="px-5"
          aria-label={`Agendar ${exame.nome}`}
        >
          Agendar
        </ButtonLink>
      </Card>
    </li>
  );
}
