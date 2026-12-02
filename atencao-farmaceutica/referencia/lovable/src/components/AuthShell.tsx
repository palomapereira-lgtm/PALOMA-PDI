import { Link } from "@tanstack/react-router";
import type { ReactNode } from "react";
import { loja } from "@/config/loja";
import { iconeRadar } from "@/components/Marca";

export function AuthShell({ children, rodape = true, subtitulo = "Agende seus exames e acompanhe seus resultados" }: { children: ReactNode; rodape?: boolean; subtitulo?: string }) {
  return (
    <div className="flex min-h-[calc(100vh-1.75rem)] flex-col items-center bg-gradient-to-b from-secondary to-background px-4 py-8">
      <div className="flex w-full max-w-[400px] flex-1 flex-col items-center justify-center gap-6">
        <div className="flex flex-col items-center gap-2 text-center">
          <img src={iconeRadar} alt="" width={64} height={64} />
          <h1 className="text-[26px] font-bold leading-tight text-foreground">Radar <span className="text-brand">Saúde</span></h1>
          <p className="text-body-sm text-muted-foreground">{subtitulo}</p>
          <span className="mt-1 inline-flex items-center gap-2 rounded-full border border-border bg-card px-3 py-1">
            <img src={loja.bandeira.logo} alt={loja.bandeira.nome} className="h-5 w-auto object-contain" />
            <span className="text-label font-medium text-foreground">{loja.unidade}</span>
          </span>
        </div>
        {children}
      </div>
      {rodape && (
        <Link to="/farmaceutico/login" className="mt-8 inline-flex min-h-11 items-center text-label text-muted-foreground hover:text-brand">
          Sou farmacêutico · Entrar
        </Link>
      )}
    </div>
  );
}

export const campo = "min-h-11 w-full rounded border border-input bg-card px-3 text-body text-foreground outline-none focus:border-primary focus:ring-2 focus:ring-highlight";
export const rotulo = "flex flex-col gap-1 text-body-sm font-medium text-foreground";
export const botaoPrimario = "inline-flex min-h-11 w-full items-center justify-center rounded bg-primary px-4 text-body font-medium text-primary-foreground transition-colors hover:bg-brand disabled:bg-primary-disabled";
