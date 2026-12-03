/**
 * Faixa de referência do exame (spec 002). Funções puras: sem JSX, sem chamada de API.
 * Só comparação numérica, sem interpretação clínica (guia de UX/UI §3 e §9).
 */
import { formatarValor } from "./formato";

/** Como a API devolve a referência: texto com as casas do exame ("0.40"). */
export type Referencia = { min: string; max: string; nota: string | null };

/** Calculada no serviço central. `null` quando o exame não tem referência. */
export type Indicacao = "abaixo" | "dentro" | "acima";

export const ROTULO_INDICACAO: Record<Indicacao, string> = {
  abaixo: "Abaixo da referência",
  dentro: "Dentro da referência",
  acima: "Acima da referência",
};

/** Folga de cada lado da faixa, em proporção da largura da faixa. */
const FOLGA = 0.5;

export type PosicaoNaBarra = {
  /** Começo e fim da faixa de referência, em % da barra (0 a 100). */
  inicioFaixa: number;
  fimFaixa: number;
  /** Onde fica o marcador do valor, em % da barra (0 a 100). */
  marcador: number;
  /** O valor passou da escala e o marcador ficou preso na ponta. */
  isNaPonta: boolean;
};

function limitar(valor: number, minimo: number, maximo: number): number {
  return Math.min(maximo, Math.max(minimo, valor));
}

function arredondar(valor: number): number {
  return Math.round(valor * 10) / 10;
}

/**
 * Posição da faixa e do marcador na barra. A escala vai de (mín − folga) a (máx + folga),
 * nunca abaixo de zero, para que valores fora da faixa ainda apareçam. Valor além da
 * escala fica preso na ponta.
 */
export function posicaoNaBarra(valor: number, min: number, max: number): PosicaoNaBarra {
  const largura = max - min;
  if (!Number.isFinite(valor) || !Number.isFinite(largura) || largura <= 0) {
    return { inicioFaixa: 0, fimFaixa: 100, marcador: 50, isNaPonta: false };
  }
  const inicioEscala = Math.max(0, min - largura * FOLGA);
  const fimEscala = max + largura * FOLGA;
  const percentual = (numero: number) => ((numero - inicioEscala) / (fimEscala - inicioEscala)) * 100;
  const bruto = percentual(valor);
  return {
    inicioFaixa: arredondar(percentual(min)),
    fimFaixa: arredondar(percentual(max)),
    marcador: arredondar(limitar(bruto, 0, 100)),
    isNaPonta: bruto < 0 || bruto > 100,
  };
}

/** Casas decimais do jeito que a API mandou ("0.40" → 2, "70" → 0). */
function casasDoTexto(valor: string): number {
  return valor.split(".")[1]?.length ?? 0;
}

/** { min: "0.40", max: "4.50" } + "mUI/L" → "0,40 a 4,50 mUI/L". */
export function textoFaixa(referencia: Referencia, unidade: string): string {
  const casas = casasDoTexto(referencia.min);
  return `${formatarValor(referencia.min, casas)} a ${formatarValor(referencia.max, casas)} ${unidade}`;
}
