import { createFileRoute, Link } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { useState } from "react";
import { Plus, Search } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { APP_TITLE } from "@/config/loja";
import { campo } from "@/components/AuthShell";
import { mascaraCpf, soDigitos } from "@/lib/formato";
import { seloConta, seloCronico } from "@/components/farmacia/Selos";
import { botaoPri, idade, semAcento } from "@/lib/farmacia-dados";

export const Route = createFileRoute("/farmaceutico/_area/pacientes/")({
  head: () => ({ meta: [
    { title: `Pacientes · ${APP_TITLE}` }, { name: "description", content: "Pacientes da farmácia." },
    { property: "og:title", content: `Pacientes · ${APP_TITLE}` }, { property: "og:description", content: "Pacientes da farmácia." },
  ] }),
  component: Pacientes,
});

function Pacientes() {
  const [busca, setBusca] = useState("");
  const q = useQuery({
    queryKey: ["farm", "pacientes"],
    queryFn: async () => {
      const { data, error } = await supabase.from("paciente").select("id, nome, cpf, nascimento, cronico, user_id").order("nome");
      if (error) throw error;
      return data ?? [];
    },
  });
  const t = semAcento(busca.trim()), dig = soDigitos(busca);
  const lista = (q.data ?? []).filter((p) => !t || semAcento(p.nome).includes(t) || (dig.length > 0 && soDigitos(p.cpf).includes(dig)));
  return (
    <div className="mx-auto flex max-w-4xl flex-col gap-5 p-4 md:p-8">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="text-h2 text-foreground">Pacientes</h1>
        <Link to="/farmaceutico/pacientes/novo" className={botaoPri}><Plus className="size-4" />Novo paciente</Link>
      </div>
      <label className="relative">
        <Search className="absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" aria-hidden />
        <input className={`${campo} pl-9`} placeholder="Buscar por nome ou CPF" value={busca} onChange={(e) => setBusca(e.target.value)} aria-label="Buscar paciente" />
      </label>
      {q.isLoading ? <p className="text-body-sm text-muted-foreground">Carregando…</p> : lista.length === 0 ? <p className="text-body-sm text-muted-foreground">Nenhum paciente encontrado.</p> : (
        <ul className="flex flex-col gap-2">
          {lista.map((p) => (
            <li key={p.id}>
              <Link to="/farmaceutico/pacientes/$id" params={{ id: p.id }} className="card-surface flex flex-wrap items-center justify-between gap-2 p-4 hover:border-primary">
                <span className="flex flex-col">
                  <span className="text-body font-medium text-foreground">{p.nome}</span>
                  <span className="text-body-sm text-muted-foreground">CPF {mascaraCpf(p.cpf)} · {idade(p.nascimento)} anos</span>
                </span>
                <span className="flex flex-wrap gap-2">{p.cronico && seloCronico}{seloConta(!!p.user_id)}</span>
              </Link>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
