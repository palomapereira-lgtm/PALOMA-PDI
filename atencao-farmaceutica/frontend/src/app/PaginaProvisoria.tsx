import { Construction } from "lucide-react";
import { Card } from "@/components/ui/Card";
import { cn } from "@/lib/cn";
import { useTituloPagina } from "@/hooks/useTituloPagina";

type PaginaProvisoriaProps = {
  titulo: string;
  /** Título da aba, quando diferente do título da tela. */
  tituloAba?: string;
  /** Área da farmácia: a página cuida do próprio espaçamento. */
  hasEspacamento?: boolean;
};

/** Tela ainda não construída: mostra o título dentro da casca certa. */
export function PaginaProvisoria({ titulo, tituloAba, hasEspacamento = false }: PaginaProvisoriaProps) {
  useTituloPagina(tituloAba ?? titulo);
  return (
    <div className={cn("flex w-full flex-col gap-4", hasEspacamento && "mx-auto max-w-4xl p-4 md:p-8")}>
      <h1 className="text-h2 text-foreground">{titulo}</h1>
      <Card className="flex items-center gap-3 p-4 text-body text-muted-foreground">
        <Construction className="size-5 shrink-0 text-brand" aria-hidden />
        Em construção
      </Card>
    </div>
  );
}
