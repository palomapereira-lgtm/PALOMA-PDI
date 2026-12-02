import { createFileRoute } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { useState } from "react";
import { Bar, BarChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import { supabase } from "@/integrations/supabase/client";
import { APP_TITLE } from "@/config/loja";
import { agoraBrasil, formatarReais, somarDias } from "@/lib/formato";
import { paraLocal } from "@/lib/farmacia-dados";

export const Route = createFileRoute("/farmaceutico/_area/painel")({
  head: () => ({ meta: [
    { title: `Painel · ${APP_TITLE}` }, { name: "description", content: "Exames, comparecimento e faturamento." },
    { property: "og:title", content: `Painel · ${APP_TITLE}` }, { property: "og:description", content: "Exames, comparecimento e faturamento." },
  ] }),
  component: Painel,
});

const FILTROS = [{ k: "hoje", l: "Hoje" }, { k: "7", l: "7 dias" }, { k: "30", l: "30 dias" }, { k: "mes", l: "Mês atual" }] as const;
type Filtro = (typeof FILTROS)[number]["k"];

function Painel() {
  const [filtro, setFiltro] = useState<Filtro>("30");
  const agora = agoraBrasil();
  const hoje = agora.data;
  const de = filtro === "hoje" ? hoje : filtro === "7" ? somarDias(hoje, -6) : filtro === "30" ? somarDias(hoje, -29) : `${hoje.slice(0, 8)}01`;
  const q = useQuery({
    queryKey: ["farm", "painel", de, hoje],
    queryFn: async () => {
      const [at, ag] = await Promise.all([
        supabase.from("atendimento").select("paciente_id, valor_cobrado, realizado_em").gte("realizado_em", new Date(`${de}T00:00:00-03:00`).toISOString()).lte("realizado_em", new Date(`${hoje}T23:59:59-03:00`).toISOString()),
        supabase.from("agendamento").select("data, hora, status").gte("data", de).lte("data", hoje),
      ]);
      if (at.error) throw at.error;
      return { at: at.data ?? [], ag: ag.data ?? [] };
    },
  });
  const at = q.data?.at ?? [], ag = q.data?.ag ?? [];
  const exames = at.length;
  const fat = at.reduce((s, a) => s + Number(a.valor_cobrado), 0);
  const horaAgora = `${String(Math.floor(agora.minutos / 60)).padStart(2, "0")}:${String(agora.minutos % 60).padStart(2, "0")}`;
  const validos = ag.filter((a) => a.status !== "cancelado");
  const passados = validos.filter((a) => a.data < hoje || a.hora.slice(0, 5) <= horaAgora);
  const comp = passados.length ? Math.round((passados.filter((a) => a.status === "realizado").length / passados.length) * 100) : null;

  const porSemana = filtro === "30" || filtro === "mes";
  const barras: { rotulo: string; exames: number }[] = [];
  const dias: string[] = [];
  for (let d = de; d <= hoje; d = somarDias(d, 1)) dias.push(d);
  const dataAt = at.map((a) => paraLocal(a.realizado_em).slice(0, 10));
  if (!porSemana) dias.forEach((d) => barras.push({ rotulo: `${d.slice(8, 10)}/${d.slice(5, 7)}`, exames: dataAt.filter((x) => x === d).length }));
  else for (let i = 0; i < dias.length; i += 7) {
    const fim = dias[Math.min(i + 6, dias.length - 1)] ?? hoje, ini = dias[i] ?? hoje;
    barras.push({ rotulo: `${ini.slice(8, 10)}/${ini.slice(5, 7)}`, exames: dataAt.filter((x) => x >= ini && x <= fim).length });
  }

  const cartoes = [
    ["Exames realizados", String(exames)],
    ["Faturamento", formatarReais(fat)],
    ["Ticket médio", formatarReais(exames ? fat / exames : 0)],
    ["Pacientes atendidos", String(new Set(at.map((a) => a.paciente_id)).size)],
    ["Agendamentos", String(validos.length)],
    ["Comparecimento", comp === null ? "—" : `${comp}%`],
  ];

  return (
    <div className="mx-auto flex max-w-5xl flex-col gap-5 p-4 md:p-8">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="text-h2 text-foreground">Painel</h1>
        <div className="flex flex-wrap gap-1 rounded-lg bg-muted p-1">
          {FILTROS.map((f) => (
            <button key={f.k} onClick={() => setFiltro(f.k)}
              className={`min-h-11 rounded px-3 text-body-sm font-medium ${filtro === f.k ? "bg-card text-brand shadow-sm" : "text-muted-foreground"}`}>{f.l}</button>
          ))}
        </div>
      </div>
      <div className="grid grid-cols-2 gap-3 lg:grid-cols-3">
        {cartoes.map(([k, v]) => (
          <div key={k} className="card-surface flex flex-col gap-1 p-4">
            <span className="text-label text-muted-foreground">{k}</span>
            <span className="text-h2 text-foreground">{q.isLoading ? "…" : v}</span>
          </div>
        ))}
      </div>
      <section className="card-surface flex flex-col gap-3 p-5">
        <h2 className="text-h3 text-foreground">Exames realizados por {porSemana ? "semana" : "dia"}</h2>
        <div className="h-64 w-full">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={barras} margin={{ top: 8, right: 8, left: -20, bottom: 0 }}>
              <CartesianGrid stroke="var(--border)" strokeDasharray="3 3" vertical={false} />
              <XAxis dataKey="rotulo" tick={{ fontSize: 12, fill: "var(--muted-foreground)" }} />
              <YAxis allowDecimals={false} tick={{ fontSize: 12, fill: "var(--muted-foreground)" }} />
              <Tooltip formatter={(v: number) => [v, "Exames"]} labelFormatter={(l) => (porSemana ? `Semana de ${l}` : l)} />
              <Bar dataKey="exames" fill="var(--brand)" radius={[4, 4, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </section>
    </div>
  );
}
