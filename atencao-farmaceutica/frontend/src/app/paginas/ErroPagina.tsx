import { useEffect } from "react";
import { useRouteError } from "react-router";
import { TestBanner } from "@/components/layout/TestBanner";
import { Button } from "@/components/ui/Button";
import { ButtonLink } from "@/components/ui/ButtonLink";
import { useTituloPagina } from "@/hooks/useTituloPagina";

/** Tela de erro inesperado (limite de erro da raiz das rotas). */
export function ErroPagina() {
  const erro = useRouteError();
  useTituloPagina("Erro");

  useEffect(() => {
    console.error(erro);
  }, [erro]);

  return (
    <>
      <TestBanner />
      <main className="flex min-h-[calc(100dvh-1.75rem)] items-center justify-center bg-background px-4">
        <div className="flex max-w-md flex-col items-center gap-2 text-center">
          <h1 className="text-h3 font-bold text-foreground">Esta página não carregou</h1>
          <p className="text-body-sm text-muted-foreground">
            Algo deu errado do nosso lado. Tente recarregar ou volte ao início.
          </p>
          <div className="mt-4 flex flex-wrap justify-center gap-2">
            <Button onClick={() => window.location.reload()}>Tentar de novo</Button>
            <ButtonLink to="/" reloadDocument variant="outline">
              Voltar ao início
            </ButtonLink>
          </div>
        </div>
      </main>
    </>
  );
}
