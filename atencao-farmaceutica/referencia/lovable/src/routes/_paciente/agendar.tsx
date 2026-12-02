import { createFileRoute, Link } from "@tanstack/react-router";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { useState } from "react";
import { CheckCircle2 } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { APP_TITLE, loja } from "@/config/loja";
import { agoraBrasil, diasAgendaveis, formatarData, formatarReais, horariosLivres, nomeDiaCurto } from "@/lib/formato";
import { examesAtivos } from "@/lib/paciente-dados";

export const Route = createFileRoute("/_paciente/agendar")({
  validateSearch: (s: Record<string, unknown>): { exame?: string } => (typeof s["exame"] === "string" ? { exame: s["exame"] } : {}),
  head: () => ({ meta: [
    { title: `Agendar exame · ${APP_TITLE}` }, { name: "description", content: "Escolha o exame, o dia e o horário." },
    { property: "og:title", content: `Agendar exame · ${APP_TITLE}` }, { property: "og:description", content: "Escolha o exame, o dia e o horário." },
  ] }),
  component: Agendar,
});

const ETAPAS = ["Exame", "Dia e horário", "Confirmar"];
const botao = "inline-flex min-h-11 items-center justify-center rounded px-4 text-body font-medium";

function Agendar() {
  const { exame: exameInicial } = Route.useSearch();
  const qc = useQueryClient();
  const [exameId, setExameId] = useState<string | undefined>(exameInicial);
  const [etapa, setEtapa] = useState(exameInicial ? 2 : 1);
  const [dia, setDia] = useState<string>();
  const [hora, setHora] = useState<string>();
  const [erro, setErro] = useState("");
  const [salvando, setSalvando] = useState(false);
  const hoje = agoraBrasil().data;
  const dias = diasAgendaveis(hoje);

  const exames = useQuery({ queryKey: ["exames-ativos"], queryFn: examesAtivos });
  const base = useQuery({
    queryKey: ["agendar", "base"],
    queryFn: async () => {
      const [l, p] = await Promise.all([supabase.from("loja").select("id").limit(1).maybeSingle(), supabase.rpc("meu_paciente_id")]);
      return { lojaId: l.data?.id ?? "", pacienteId: (p.data as string) ?? "" };
    },
  });
  const ocupados = useQuery({
    queryKey: ["agendar", "ocupados", base.data?.lojaId],
    enabled: !!base.data?.lojaId,
    queryFn: async () => {
      const { data } = await supabase.rpc("horarios_ocupados", { _loja: base.data!.lojaId, _de: dias[0] ?? hoje, _ate: dias[dias.length - 1] ?? hoje });
      return new Set((data ?? []).map((o) => `${o.data} ${o.hora.slice(0, 5)}`));
    },
  });

  const exame = exames.data?.find((e) => e.id === exameId);
  const diaSel = dia ?? dias.find((d) => horariosLivres(d, ocupados.data ?? new Set()).length > 0) ?? dias[0] ?? hoje;
  const livres = horariosLivres(diaSel, ocupados.data ?? new Set());

  async function confirmar() {
    if (!exame || !hora || !base.data) return;
    setErro(""); setSalvando(true);
    const { error } = await supabase.from("agendamento").insert({ loja_id: base.data.lojaId, paciente_id: base.data.pacienteId, exame_id: exame.id, data: diaSel, hora });
    setSalvando(false);
    if (error) {
      setHora(undefined); setEtapa(2);
      await ocupados.refetch();
      return setErro(error.code === "23505" ? "Este horário acabou de ser reservado. Escolha outro." : "Não foi possível agendar. Tente novamente.");
    }
    qc.invalidateQueries({ queryKey: ["paciente"] });
    qc.invalidateQueries({ queryKey: ["agendar", "ocupados"] });
    setEtapa(4);
  }

  if (etapa === 4 && exame && hora) return (
    <div className="card-surface mx-auto flex max-w-md flex-col items-center gap-4 p-6 text-center">
      <CheckCircle2 className="size-12 text-brand" aria-hidden />
      <h1 className="text-h2 text-foreground">Exame agendado!</h1>
      <p className="text-body text-foreground">{exame.nome} · {formatarData(diaSel)} às {hora}</p>
      <p className="text-body-sm text-muted-foreground">{loja.unidade} · {loja.endereco}</p>
      {exame.orientacao && <p className="rounded bg-muted px-3 py-2 text-body-sm text-muted-foreground">{exame.orientacao}</p>}
      <Link to="/inicio" className={`${botao} w-full bg-primary text-primary-foreground hover:bg-brand`}>Voltar ao início</Link>
    </div>
  );

  return (
    <div className="mx-auto flex max-w-2xl flex-col gap-5">
      <h1 className="text-h2 text-foreground">Agendar exame</h1>
      <ol className="grid grid-cols-3 gap-2" aria-label="Etapas">
        {ETAPAS.map((t, i) => (
          <li key={t} className="flex flex-col gap-1">
            <span className={`h-1.5 rounded-full ${i < etapa ? "bg-brand" : "bg-muted"}`} />
            <span className={`text-label ${i + 1 === etapa ? "font-medium text-brand" : "text-muted-foreground"}`}>{i + 1}. {t}</span>
          </li>
        ))}
      </ol>
      {erro && <p role="alert" className="rounded bg-warning-bg px-3 py-2 text-body-sm text-warning-fg">{erro}</p>}

      {etapa === 1 && (
        <section className="flex flex-col gap-3">
          <h2 className="text-h3 text-foreground">Qual exame?</h2>
          {exames.isLoading ? <p className="text-body-sm text-muted-foreground">Carregando…</p> : exames.data?.map((e) => (
            <button key={e.id} onClick={() => { setExameId(e.id); setEtapa(2); }}
              className={`card-surface flex flex-wrap items-center justify-between gap-3 p-4 text-left hover:border-primary ${e.id === exameId ? "border-primary" : ""}`}>
              <span className="flex flex-col">
                <span className="text-label text-muted-foreground">{e.categoria}</span>
                <span className="text-body font-bold text-foreground">{e.nome}</span>
              </span>
              <span className="flex items-center gap-2">
                {e.selo_preparo && <span className="rounded-full bg-secondary px-3 py-1 text-label font-medium text-secondary-foreground">{e.selo_preparo}</span>}
                <span className="text-body font-medium text-foreground">{formatarReais(Number(e.preco_padrao))}</span>
              </span>
            </button>
          ))}
        </section>
      )}

      {etapa === 2 && (
        <section className="flex flex-col gap-4">
          <h2 className="text-h3 text-foreground">Escolha o dia e o horário{exame ? ` · ${exame.nome}` : ""}</h2>
          <div className="-mx-4 flex gap-2 overflow-x-auto px-4 pb-1">
            {dias.map((d) => (
              <button key={d} onClick={() => { setDia(d); setHora(undefined); }}
                className={`flex min-h-14 w-16 shrink-0 flex-col items-center justify-center rounded-lg border text-body-sm ${d === diaSel ? "border-primary bg-primary text-primary-foreground" : "border-border bg-card text-foreground"}`}>
                <span className="text-label">{nomeDiaCurto(d)}</span>
                <span className="font-bold">{d.slice(8, 10)}/{d.slice(5, 7)}</span>
              </button>
            ))}
          </div>
          {ocupados.isLoading ? <p className="text-body-sm text-muted-foreground">Carregando horários…</p>
            : livres.length === 0 ? <p className="text-body-sm text-muted-foreground">Não há horários livres neste dia.</p> : (
            <div className="grid grid-cols-3 gap-2 sm:grid-cols-5">
              {livres.map((h) => (
                <button key={h} onClick={() => setHora(h)}
                  className={`min-h-11 rounded border text-body font-medium ${h === hora ? "border-primary bg-primary text-primary-foreground" : "border-border bg-card text-foreground hover:border-primary"}`}>{h}</button>
              ))}
            </div>
          )}
          <div className="flex gap-2">
            <button onClick={() => setEtapa(1)} className={`${botao} flex-1 bg-secondary text-secondary-foreground`}>Voltar</button>
            <button disabled={!hora || !exame} onClick={() => { setErro(""); setEtapa(3); }} className={`${botao} flex-1 bg-primary text-primary-foreground hover:bg-brand disabled:bg-primary-disabled`}>Continuar</button>
          </div>
        </section>
      )}

      {etapa === 3 && exame && hora && (
        <section className="flex flex-col gap-4">
          <h2 className="text-h3 text-foreground">Confirme seu agendamento</h2>
          <dl className="card-surface grid gap-3 p-4 text-body">
            {[["Exame", exame.nome], ["Data", formatarData(diaSel)], ["Horário", hora], ["Unidade", `${loja.bandeira.nome} · ${loja.unidade}`], ["Endereço", loja.endereco]].map(([k, v]) => (
              <div key={k} className="flex flex-wrap justify-between gap-2"><dt className="text-muted-foreground">{k}</dt><dd className="font-medium text-foreground">{v}</dd></div>
            ))}
            {exame.orientacao && <p className="rounded bg-muted px-3 py-2 text-body-sm text-muted-foreground">{exame.orientacao}</p>}
          </dl>
          <div className="flex gap-2">
            <button onClick={() => setEtapa(2)} className={`${botao} flex-1 bg-secondary text-secondary-foreground`}>Voltar</button>
            <button disabled={salvando} onClick={confirmar} className={`${botao} flex-1 bg-primary text-primary-foreground hover:bg-brand disabled:bg-primary-disabled`}>Confirmar agendamento</button>
          </div>
        </section>
      )}
    </div>
  );
}
