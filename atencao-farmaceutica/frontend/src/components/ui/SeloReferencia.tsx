import { ArrowDown, ArrowUp, Check, type LucideIcon } from "lucide-react";
import { cn } from "@/lib/cn";
import { ROTULO_INDICACAO, type Indicacao } from "@/lib/referencia";

const estiloPorIndicacao: Record<Indicacao, { Icone: LucideIcon; classes: string }> = {
  dentro: { Icone: Check, classes: "bg-ref-dentro text-ref-dentro-foreground" },
  abaixo: { Icone: ArrowDown, classes: "bg-ref-fora text-ref-fora-foreground" },
  acima: { Icone: ArrowUp, classes: "bg-ref-fora text-ref-fora-foreground" },
};

type SeloReferenciaProps = {
  indicacao: Indicacao;
  className?: string;
};

/**
 * "Dentro / Abaixo / Acima da referência": cor + ícone + texto (a cor nunca sozinha).
 * Abaixo e acima usam a mesma cor; nunca vermelho (guia de UX/UI §3).
 */
export function SeloReferencia({ indicacao, className }: SeloReferenciaProps) {
  const { Icone, classes } = estiloPorIndicacao[indicacao];
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1.5 self-start rounded-full px-3 py-1 text-body-sm font-bold whitespace-nowrap",
        classes,
        className,
      )}
    >
      <Icone className="size-4 shrink-0" strokeWidth={2.5} aria-hidden />
      {ROTULO_INDICACAO[indicacao]}
    </span>
  );
}
