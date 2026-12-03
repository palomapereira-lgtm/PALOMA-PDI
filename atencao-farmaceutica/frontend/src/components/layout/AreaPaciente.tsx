import { CalendarPlus, ClipboardList, Home, LogOut, type LucideIcon } from "lucide-react";
import type { ReactNode } from "react";
import { NavLink } from "react-router";
import { enderecoDaLoja, useLojaAtual } from "@/features/loja";
import { cn } from "@/lib/cn";
import { Marca } from "./Marca";
import { LogoBandeira } from "./LogoBandeira";

type ItemMenu = { to: string; rotulo: string; Icone: LucideIcon };

const itensMenu: readonly ItemMenu[] = [
  { to: "/inicio", rotulo: "Início", Icone: Home },
  { to: "/agendar", rotulo: "Agendar", Icone: CalendarPlus },
  { to: "/meus-resultados", rotulo: "Resultados", Icone: ClipboardList },
];

type AreaPacienteProps = {
  children: ReactNode;
  onSair: () => void;
};

/** Casca da área do paciente: cabeçalho da loja, rodapé (computador) e menu inferior (celular). */
export function AreaPaciente({ children, onSair }: AreaPacienteProps) {
  const { loja } = useLojaAtual();

  return (
    <div className="flex min-h-[calc(100dvh-1.75rem)] flex-col">
      <header className="border-b border-border bg-card" data-nao-imprimir>
        <div className="mx-auto flex w-full max-w-6xl items-center justify-between gap-3 px-4 py-2 md:px-6 md:py-3">
          <div className="flex min-w-0 flex-col md:flex-row md:items-center md:gap-3">
            {loja ? (
              <>
                <LogoBandeira
                  nome={loja.bandeira.nome}
                  logoUrl={loja.bandeira.logoUrl}
                  className="self-start md:self-center"
                />
                <span className="truncate text-label text-muted-foreground md:text-body-sm">{loja.nome}</span>
              </>
            ) : (
              <span aria-hidden className="h-7 w-32 animate-pulse rounded-md bg-muted" />
            )}
          </div>
          <div className="flex shrink-0 items-center gap-4">
            <Marca className="hidden md:inline-flex" />
            <button
              type="button"
              onClick={onSair}
              className={cn(
                "inline-flex min-h-11 items-center gap-2 rounded-full border border-border px-4",
                "text-body-sm font-medium text-muted-foreground hover:bg-muted",
                "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
              )}
            >
              <LogOut className="size-4" aria-hidden />
              Sair
            </button>
          </div>
        </div>
      </header>

      <main className="mx-auto w-full max-w-6xl min-w-0 flex-1 px-4 pt-5 pb-24 md:px-6 md:pt-8 md:pb-12">{children}</main>

      <footer className="hidden border-t border-border bg-card md:block" data-nao-imprimir>
        <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-2 px-4 py-4 md:px-6 text-label text-muted-foreground">
          <span>{loja ? `${loja.bandeira.nome} · ${loja.nome} · ${enderecoDaLoja(loja)}` : ""}</span>
          <span>Versão de teste — dados fictícios · por Radar Saúde</span>
        </div>
      </footer>

      <nav
        aria-label="Menu principal"
        className="fixed inset-x-0 bottom-0 z-40 flex border-t border-border bg-card md:hidden"
        data-nao-imprimir
      >
        {itensMenu.map(({ to, rotulo, Icone }) => (
          <NavLink
            key={to}
            to={to}
            className={({ isActive }) =>
              cn(
                "flex min-h-14 min-w-0 flex-1 flex-col items-center justify-center gap-1 text-label font-medium",
                "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-inset",
                isActive ? "text-brand" : "text-muted-foreground",
              )
            }
          >
            <Icone className="size-5" aria-hidden />
            {rotulo}
          </NavLink>
        ))}
      </nav>
    </div>
  );
}
