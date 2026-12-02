import { ButtonLink } from "@/components/ui/ButtonLink";
import { useTituloPagina } from "@/hooks/useTituloPagina";

export function NaoEncontrada() {
  useTituloPagina("Página não encontrada");
  return (
    <main className="flex min-h-[calc(100dvh-1.75rem)] items-center justify-center bg-background px-4">
      <div className="flex max-w-md flex-col items-center gap-2 text-center">
        <p className="text-7xl font-bold text-foreground" aria-hidden>
          404
        </p>
        <h1 className="mt-2 text-h3 font-bold text-foreground">Página não encontrada</h1>
        <p className="text-body-sm text-muted-foreground">A página que você procura não existe ou mudou de endereço.</p>
        <ButtonLink to="/" className="mt-4">
          Voltar ao início
        </ButtonLink>
      </div>
    </main>
  );
}
