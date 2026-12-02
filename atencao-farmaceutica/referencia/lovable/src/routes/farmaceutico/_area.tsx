import { createFileRoute, Link, Outlet, redirect, useNavigate } from "@tanstack/react-router";
import { useQueryClient } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { iconeRadar } from "@/components/Marca";
import { usuarioComPapel } from "@/lib/sessao";
import { CalendarDays, Users, LayoutDashboard, Megaphone, LogOut } from "lucide-react";

export const Route = createFileRoute("/farmaceutico/_area")({
  ssr: false,
  beforeLoad: async () => {
    if (!(await usuarioComPapel("farmaceutico"))) throw redirect({ to: "/farmaceutico/login" });
  },
  component: AreaLayout,
});

const items = [
  { to: "/farmaceutico", label: "Agenda", icon: CalendarDays, exact: true },
  { to: "/farmaceutico/pacientes", label: "Pacientes", icon: Users, exact: false },
  { to: "/farmaceutico/painel", label: "Painel", icon: LayoutDashboard, exact: false },
  { to: "/farmaceutico/divulgar", label: "Divulgar", icon: Megaphone, exact: false },
] as const;

function Brand() {
  return (
    <span className="flex min-w-0 items-center gap-2">
      <img src={iconeRadar} alt="" width={24} height={24} className="shrink-0" />
      <span className="flex min-w-0 flex-col">
        <span className="text-body font-bold text-foreground">Radar <span className="text-brand">Saúde</span></span>
        <span className="text-label text-muted-foreground">Área da farmácia</span>
      </span>
    </span>
  );
}

function AreaLayout() {
  const qc = useQueryClient();
  const navigate = useNavigate();
  async function sair() {
    await qc.cancelQueries(); qc.clear();
    await supabase.auth.signOut();
    navigate({ to: "/farmaceutico/login", replace: true });
  }
  return (
    <div className="flex min-h-[calc(100vh-1.75rem)]">
      <aside className="print:hidden sticky top-7 hidden h-[calc(100vh-1.75rem)] w-60 shrink-0 flex-col gap-1 border-r border-sidebar-border bg-sidebar p-4 md:flex">
        <div className="mb-4 px-3"><Brand /></div>
        {items.map(({ to, label, icon: Icon, exact }) => (
          <Link key={label} to={to} activeOptions={{ exact }}
            className="flex min-h-11 items-center gap-3 rounded px-3 text-body-sm font-medium text-sidebar-foreground hover:bg-muted"
            activeProps={{ className: "bg-sidebar-accent !text-brand" }}>
            <Icon className="size-5" aria-hidden />{label}
          </Link>
        ))}
        <button onClick={sair} className="flex min-h-11 items-center gap-3 rounded px-3 text-body-sm font-medium text-sidebar-foreground hover:bg-muted">
          <LogOut className="size-5" aria-hidden />Sair
        </button>
      </aside>
      <div className="flex min-w-0 flex-1 flex-col">
        <header className="print:hidden sticky top-7 z-40 flex items-center justify-between border-b border-border bg-card px-4 py-2 md:hidden">
          <Brand />
          <button onClick={sair} className="inline-flex min-h-11 items-center gap-2 rounded px-3 text-body-sm font-medium text-muted-foreground hover:bg-muted">
            <LogOut className="size-4" aria-hidden />Sair
          </button>
        </header>
        <main className="min-w-0 flex-1 pb-20 md:pb-0"><Outlet /></main>
      </div>
      <nav className="print:hidden fixed inset-x-0 bottom-0 z-40 flex border-t border-border bg-card md:hidden">
        {items.map(({ to, label, icon: Icon, exact }) => (
          <Link key={label} to={to} activeOptions={{ exact }}
            className="flex min-h-14 min-w-0 flex-1 flex-col items-center justify-center gap-1 text-label font-medium text-muted-foreground"
            activeProps={{ className: "!text-brand" }}>
            <Icon className="size-5" aria-hidden />{label}
          </Link>
        ))}
      </nav>
    </div>
  );
}
