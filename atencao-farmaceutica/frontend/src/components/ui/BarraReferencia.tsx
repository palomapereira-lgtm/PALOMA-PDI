import { cn } from "@/lib/cn";
import { formatarValor } from "@/lib/formato";
import { posicaoNaBarra, textoFaixa, type Referencia } from "@/lib/referencia";

type BarraReferenciaProps = {
  /** Valor do resultado como a API manda ("2.90"). */
  valor: string;
  casasDecimais: number;
  unidade: string;
  referencia: Referencia;
  className?: string;
};

/**
 * Barra horizontal com a faixa de referência (verde suave) e o marcador do valor.
 * Embaixo, "Referência: 0,40 a 4,50 mUI/L" e a nota ("Adultos"). O leitor de tela
 * recebe a mesma informação em uma frase.
 */
export function BarraReferencia({ valor, casasDecimais, unidade, referencia, className }: BarraReferenciaProps) {
  const posicao = posicaoNaBarra(Number(valor), Number(referencia.min), Number(referencia.max));
  const faixa = textoFaixa(referencia, unidade);
  const descricao = `Seu valor, ${formatarValor(valor, casasDecimais)} ${unidade}, marcado na faixa de referência de ${faixa}.`;

  return (
    <div className={cn("flex flex-col gap-2", className)}>
      <div className="px-2" role="img" aria-label={descricao}>
        <div className="relative h-2.5 rounded-full bg-muted">
          <span
            aria-hidden
            className="absolute inset-y-0 rounded-full bg-ref-faixa"
            style={{ left: `${posicao.inicioFaixa}%`, right: `${100 - posicao.fimFaixa}%` }}
          />
          <span
            aria-hidden
            className="absolute top-1/2 size-4 -translate-x-1/2 -translate-y-1/2 rounded-full border-[3px] border-card bg-foreground ring-1 ring-foreground"
            style={{ left: `${posicao.marcador}%` }}
          />
        </div>
      </div>
      <p className="flex flex-wrap items-baseline justify-between gap-x-3 gap-y-0.5 text-label text-muted-foreground">
        <span>Referência: {faixa}</span>
        {referencia.nota && <span>{referencia.nota}</span>}
      </p>
    </div>
  );
}
