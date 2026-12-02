import { createFileRoute, Link, Outlet, redirect, useNavigate } from "@tanstack/react-router";
import { useQueryClient } from "@tanstack/react-query";
import { CalendarPlus, ClipboardList, Home, LogOut } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { loja } from "@/config/loja";
import { MarcaRadar } from "@/components/Marca";
import { usuarioComPapel } from "@/lib/sessao";

export const Route = createFileRoute("/_paciente")({
  ssr: false,
  beforeLoad: async () => {
    const user = await usuarioComPapel("paciente");
    if (!user) throw redirect({ to: "/" });
    return { userId: user.id };
  },
  component: Layout,
});

const nav = [
  { to: "/inicio", label: "Início", icon: Home },
  { to: "/agendar", label: "Agendar", icon: CalendarPlus },
  { to: "/meus-resultados", label: "Resultados", icon: ClipboardList },
] as const;

function Layout() {
  const qc = useQueryClient();
  const navigate = useNavigate();
  async function sair() {
    await qc.cancelQueries(); qc.clear();
    await supabase.auth.signOut();
    navigate({ to: "/", replace: true });
  }
  return (
    <div className="flex min-h-[calc(100vh-1.75rem)] flex-col">
      <header className="border-b border-border bg-card">
        <div className="mx-auto flex w-full max-w-5xl items-center justify-between gap-3 px-4 py-2">
          <div className="flex min-w-0 flex-col md:flex-row md:items-center md:gap-3">
            <img src={loja.bandeira.logo} alt={loja.bandeira.nome} className="h-7 w-auto self-start object-contain md:h-9 md:self-center" />
            <span className="text-label text-muted-foreground md:text-body-sm">{loja.unidade}</span>
          </div>
          <div className="flex items-center gap-4">
            <span className="hidden md:inline-flex"><MarcaRadar /></span>
            <button onClick={sair} className="inline-flex min-h-11 items-center gap-2 rounded-full border border-border px-4 text-body-sm font-medium text-muted-foreground hover:bg-muted">
              <LogOut className="size-4" aria-hidden />Sair
            </button>
          </div>
        </div>
      </header>
      <main className="mx-auto w-full max-w-5xl flex-1 px-4 pb-24 pt-6 md:pb-10"><Outlet /></main>
      <footer className="hidden border-t border-border bg-card md:block">
        <div className="mx-auto flex max-w-5xl flex-wrap items-center justify-between gap-2 px-4 py-4 text-label text-muted-foreground">
          <span>{loja.bandeira.nome} · {loja.unidade} · {loja.endereco}</span>
          <span>Versão de teste — dados fictícios · por Radar Saúde</span>
        </div>
      </footer>
      <nav className="fixed inset-x-0 bottom-0 z-40 flex border-t border-border bg-card md:hidden">
        {nav.map(({ to, label, icon: Icon }) => (
          <Link key={to} to={to} className="flex min-h-14 min-w-0 flex-1 flex-col items-center justify-center gap-1 text-label font-medium text-muted-foreground" activeProps={{ className: "!text-brand" }}>
            <Icon className="size-5" aria-hidden />{label}
          </Link>
        ))}
      </nav>
    </div>
  );
}
