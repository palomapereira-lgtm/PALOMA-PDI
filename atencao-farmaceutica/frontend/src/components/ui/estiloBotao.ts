import { cn } from "@/lib/cn";

/** Mapa de variantes compartilhado por `Button` e `ButtonLink` (mesmo visual, elementos diferentes). */
export const variantesBotao = {
  primary: "bg-primary text-primary-foreground hover:bg-brand disabled:bg-primary-disabled",
  secondary: "bg-secondary text-secondary-foreground hover:bg-highlight",
  outline: "border border-border bg-card text-muted-foreground hover:bg-muted",
  ghost: "text-muted-foreground hover:bg-muted",
  destructive: "bg-destructive text-destructive-foreground hover:bg-destructive/90",
  /** Botão branco sobre o bloco azul de destaque (Início). */
  inverso: "bg-card text-brand shadow-destaque hover:bg-secondary focus-visible:ring-card focus-visible:ring-offset-brand",
} as const;

export const tamanhosBotao = {
  sm: "min-h-11 gap-2 px-3 text-body-sm",
  md: "min-h-11 gap-2 px-4 text-body",
  lg: "min-h-12 gap-2 px-6 text-body",
  /** Ação principal da tela (52 px). */
  xl: "min-h-13 gap-2 rounded-xl px-6 text-lg font-bold",
  icon: "size-11 shrink-0",
} as const;

export type VarianteBotao = keyof typeof variantesBotao;
export type TamanhoBotao = keyof typeof tamanhosBotao;

export function classesBotao(variant: VarianteBotao, size: TamanhoBotao, className?: string) {
  return cn(
    "inline-flex items-center justify-center rounded-md font-medium",
    "transition-colors",
    "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2",
    "disabled:pointer-events-none disabled:opacity-60",
    tamanhosBotao[size],
    variantesBotao[variant],
    className,
  );
}
