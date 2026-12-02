import { CalendarDays, LayoutDashboard, LogOut, Megaphone, Users, type LucideIcon } from "lucide-react";
import type { ReactNode } from "react";
import { NavLink } from "react-router";
import { cn } from "@/lib/cn";
import { ICONE_RADAR } from "./Marca";

type ItemMenu = { to: string; rotulo: string; Icone: LucideIcon; isExato: boolean };

const itensMenu: readonly ItemMenu[] = [
  { to: "/farmaceutico", rotulo: "Agenda", Icone: CalendarDays, isExato: true },
  { to: "/farmaceutico/pacientes", rotulo: "Pacientes", Icone: Users, isExato: false },
  { to: "/farmaceutico/painel", rotulo: "Painel", Icone: LayoutDashboard, isExato: false },
  { to: "/farmaceutico/divulgar", rotulo: "Divulgar", Icone: Megaphone, isExato: false },
];

const focoVisivel = "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring";

function MarcaArea() {
  return (
    <span className="flex min-w-0 items-center gap-2">
      <img src={ICONE_RADAR} alt="" width={24} height={24} className="shrink-0" />
      <span className="flex min-w-0 flex-col">
        <span className="text-body font-bold text-foreground">
          Radar <span className="text-brand">Saúde</span>
        </span>
        <span className="text-label text-muted-foreground">Área da farmácia</span>
      </span>
    </span>
  );
}

type AreaFarmaciaProps = {
  children: ReactNode;
  onSair: () => void;
};

/** Casca da área da farmácia: barra lateral (computador), cabeçalho e menu inferior (celular). */
export function AreaFarmacia({ children, onSair }: AreaFarmaciaProps) {
  return (
    <div className="flex min-h-[calc(100dvh-1.75rem)]">
      <aside
        data-nao-imprimir
        className="sticky top-7 hidden h-[calc(100dvh-1.75rem)] w-60 shrink-0 flex-col gap-1 border-r border-sidebar-border bg-sidebar p-4 md:flex"
      >
        <div className="mb-4 px-3">
          <MarcaArea />
        </div>
        <nav aria-label="Menu da farmácia" className="flex flex-col gap-1">
          {itensMenu.map(({ to, rotulo, Icone, isExato }) => (
            <NavLink
              key={to}
              to={to}
              end={isExato}
              className={({ isActive }) =>
                cn(
                  "flex min-h-11 items-center gap-3 rounded-md px-3 text-body-sm font-medium",
                  focoVisivel,
                  isActive ? "bg-sidebar-accent text-brand" : "text-sidebar-foreground hover:bg-muted",
                )
              }
            >
              <Icone className="size-5" aria-hidden />
              {rotulo}
            </NavLink>
          ))}
          <button
            type="button"
            onClick={onSair}
            className={cn(
              "flex min-h-11 items-center gap-3 rounded-md px-3 text-body-sm font-medium text-sidebar-foreground hover:bg-muted",
              focoVisivel,
            )}
          >
            <LogOut className="size-5" aria-hidden />
            Sair
          </button>
        </nav>
      </aside>

      <div className="flex min-w-0 flex-1 flex-col">
        <header
          data-nao-imprimir
          className="sticky top-7 z-40 flex items-center justify-between gap-3 border-b border-border bg-card px-4 py-2 md:hidden"
        >
          <MarcaArea />
          <button
            type="button"
            onClick={onSair}
            className={cn(
              "inline-flex min-h-11 shrink-0 items-center gap-2 rounded-md px-3 text-body-sm font-medium text-muted-foreground hover:bg-muted",
              focoVisivel,
            )}
          >
            <LogOut className="size-4" aria-hidden />
            Sair
          </button>
        </header>
        <main className="min-w-0 flex-1 pb-20 md:pb-0">{children}</main>
      </div>

      <nav
        aria-label="Menu da farmácia"
        data-nao-imprimir
        className="fixed inset-x-0 bottom-0 z-40 flex border-t border-border bg-card md:hidden"
      >
        {itensMenu.map(({ to, rotulo, Icone, isExato }) => (
          <NavLink
            key={to}
            to={to}
            end={isExato}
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
