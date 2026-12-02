import { LoaderCircle } from "lucide-react";
import { cn } from "@/lib/cn";

type CarregandoProps = {
  texto?: string;
  className?: string;
};

/** Região de carregamento com status acessível. Texto padrão: "Carregando…". */
export function Carregando({ texto = "Carregando…", className }: CarregandoProps) {
  return (
    <p role="status" className={cn("flex items-center gap-2 text-body-sm text-muted-foreground", className)}>
      <LoaderCircle className="size-4 shrink-0 animate-spin" aria-hidden />
      {texto}
    </p>
  );
}
