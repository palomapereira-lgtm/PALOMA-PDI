import { BotaoComprovante } from "@/components/Comprovante";
import { agoraBrasil, formatarData, formatarNumero } from "@/lib/formato";

type R = { id: string; valor_resultado: number | string; realizado_em: string; exame: { nome: string; unidade: string; casas_decimais: number } | null };

export function ResultadoItem({ r, comprovante = false }: { r: R; comprovante?: boolean }) {
  return (
    <li className="card-surface flex flex-wrap items-center justify-between gap-2 p-4">
      <span className="flex flex-col">
        <span className="text-body font-medium text-foreground">{r.exame?.nome}</span>
        <span className="text-body-sm text-muted-foreground">{formatarData(agoraBrasil(new Date(r.realizado_em)).data)}</span>
      </span>
      <span className="text-h3 text-foreground">{formatarNumero(Number(r.valor_resultado), r.exame?.casas_decimais ?? 0)} {r.exame?.unidade}</span>
      {comprovante && <BotaoComprovante atendimentoId={r.id} />}
    </li>
  );
}
