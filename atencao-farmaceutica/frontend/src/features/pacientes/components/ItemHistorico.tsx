import { FileText, Pencil, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { ButtonLink } from "@/components/ui/ButtonLink";
import { Card } from "@/components/ui/Card";
import { SeloReferencia } from "@/components/ui/SeloReferencia";
import { formatarDataHora, formatarMoeda, formatarValor } from "@/lib/formato";
import type { AtendimentoDaFicha } from "../types";

type ItemHistoricoProps = {
  atendimento: AtendimentoDaFicha;
  onVerComprovante: () => void;
  onExcluir: () => void;
};

/** Um atendimento do histórico: exame, resultado, data, valor, observação e ações. */
export function ItemHistorico({ atendimento, onVerComprovante, onExcluir }: ItemHistoricoProps) {
  const { exame } = atendimento;
  return (
    <li>
      <Card className="flex flex-col gap-2 p-4 sm:flex-row sm:items-center sm:justify-between">
        <span className="flex min-w-0 flex-col gap-0.5">
          <span className="flex flex-wrap items-center gap-x-2 gap-y-1">
            <span className="text-body font-medium text-foreground">
              {exame.nome} · {formatarValor(atendimento.valorResultado, exame.casasDecimais)} {exame.unidade}
            </span>
            {atendimento.indicacao && (
              <SeloReferencia indicacao={atendimento.indicacao} className="px-2 py-0.5 text-label" />
            )}
          </span>
          <span className="text-body-sm text-muted-foreground">
            {formatarDataHora(atendimento.realizadoEm, " ")} · {formatarMoeda(atendimento.valorCobrado)}
          </span>
          {atendimento.observacao && (
            <span className="text-body-sm break-words text-muted-foreground">{atendimento.observacao}</span>
          )}
        </span>
        <span className="flex flex-wrap gap-2">
          <Button size="sm" variant="secondary" onClick={onVerComprovante}>
            <FileText className="size-4" aria-hidden />
            Ver comprovante
          </Button>
          <ButtonLink
            size="sm"
            variant="secondary"
            to={`/farmaceutico/pacientes/${atendimento.pacienteId}/atendimentos/${atendimento.id}/editar`}
          >
            <Pencil className="size-4" aria-hidden />
            Editar
          </ButtonLink>
          <Button size="sm" variant="ghost" className="text-destructive" onClick={onExcluir}>
            <Trash2 className="size-4" aria-hidden />
            Excluir
          </Button>
        </span>
      </Card>
    </li>
  );
}
