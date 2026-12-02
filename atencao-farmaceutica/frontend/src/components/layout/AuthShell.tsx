import type { ReactNode } from "react";
import { useLojaAtual } from "@/features/loja";
import { TextLink } from "@/components/ui/TextLink";
import { ICONE_RADAR } from "./Marca";
import { LogoBandeira } from "./LogoBandeira";

type AuthShellProps = {
  children: ReactNode;
  subtitulo?: string;
  /** Link discreto no pé da página (ex.: "Sou farmacêutico · Entrar"). */
  rodapeLink?: { to: string; texto: string };
};

/** Moldura das telas de entrar e criar conta: degradê, marca Radar Saúde e selo da loja. */
export function AuthShell({
  children,
  subtitulo = "Agende seus exames e acompanhe seus resultados",
  rodapeLink,
}: AuthShellProps) {
  const { loja, isLoading } = useLojaAtual();

  return (
    <div className="flex min-h-[calc(100dvh-1.75rem)] flex-col items-center bg-gradient-to-b from-secondary to-background px-4 py-8">
      <main className="flex w-full max-w-[400px] flex-1 flex-col items-center justify-center gap-6">
        <div className="flex flex-col items-center gap-2 text-center">
          <img src={ICONE_RADAR} alt="" width={64} height={64} />
          <h1 className="text-[26px] leading-tight font-bold text-foreground">
            Radar <span className="text-brand">Saúde</span>
          </h1>
          <p className="text-body-sm text-muted-foreground">{subtitulo}</p>
          {loja ? (
            <span className="mt-1 inline-flex max-w-full items-center gap-2 rounded-full border border-border bg-card px-3 py-1">
              <LogoBandeira nome={loja.bandeira.nome} logoUrl={loja.bandeira.logoUrl} size="sm" />
              <span className="truncate text-label font-medium text-foreground">{loja.nome}</span>
            </span>
          ) : (
            isLoading && (
              <span
                aria-hidden
                className="mt-1 inline-flex h-7 w-48 animate-pulse rounded-full border border-border bg-card"
              />
            )
          )}
        </div>
        {children}
      </main>
      {rodapeLink && (
        <TextLink to={rodapeLink.to} variant="discreto" className="mt-8">
          {rodapeLink.texto}
        </TextLink>
      )}
    </div>
  );
}
