import { cn } from "@/lib/cn";

export const ICONE_RADAR = "/marca/radar-saude-icone.svg";

const tamanhos = {
  sm: { icone: 16, texto: "text-body-sm" },
  md: { icone: 24, texto: "text-body" },
} as const;

type MarcaProps = {
  size?: keyof typeof tamanhos;
  className?: string;
};

/** Ícone do Radar + "Radar Saúde" (Saúde na cor da marca). */
export function Marca({ size = "md", className }: MarcaProps) {
  const { icone, texto } = tamanhos[size];
  return (
    <span className={cn("inline-flex items-center gap-2", className)}>
      <img src={ICONE_RADAR} alt="" width={icone} height={icone} className="shrink-0" />
      <span className={cn("font-bold text-foreground", texto)}>
        Radar <span className="text-brand">Saúde</span>
      </span>
    </span>
  );
}
