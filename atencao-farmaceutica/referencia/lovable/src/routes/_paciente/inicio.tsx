import { createFileRoute, Link } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { ChevronRight, Plus } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { StatusBadge } from "@/components/StatusBadge";
import { AvisoDiagnostico } from "@/components/AvisoDiagnostico";
import { ResultadoItem } from "@/components/ResultadoItem";
import { APP_TITLE, loja } from "@/config/loja";
import { agoraBrasil, formatarData, formatarHora, formatarReais, nomeDiaCurto } from "@/lib/formato";
import { examesAtivos, meusResultados } from "@/lib/paciente-dados";

export const Route = createFileRoute("/_paciente/inicio")({
  head: () => ({ meta: [
    { title: `Início · ${APP_TITLE}` }, { name: "description", content: "Seus agendamentos e resultados." },
    { property: "og:title", content: `Início · ${APP_TITLE}` }, { property: "og:description", content: "Seus agendamentos e resultados." },
  ] }),
  component: Inicio,
});

const MESES = ["jan", "fev", "mar", "abr", "mai", "jun", "jul", "ago", "set", "out", "nov", "dez"];
const passos = ["Escolha exame e horário", "Faça o exame na farmácia", "Veja seus resultados aqui"];

function Inicio() {
  const { data, isLoading } = useQuery({
    queryKey: ["paciente", "inicio"],
    queryFn: async () => {
      const hoje = agoraBrasil().data;
      const [p, a, exames, resultados] = await Promise.all([
        supabase.from("paciente").select("nome").maybeSingle(),
        supabase.from("agendamento").select("id, data, hora, status, exame:exame_id(nome, orientacao)").eq("status", "agendado").gte("data", hoje).order("data").order("hora"),
        examesAtivos(), meusResultados(3),
      ]);
      return { nome: p.data?.nome ?? "", agendamentos: a.data ?? [], exames, resultados };
    },
  });
  if (isLoading || !data) return <p className="text-body text-muted-foreground">Carregando…</p>;
  const primeiro = data.nome.split(" ")[0];
  type Ag = (typeof data.agendamentos)[number];

  const Agendamento = ({ a }: { a: Ag }) => (
    <div className="card-surface flex flex-col gap-3 p-4">
      <div className="flex items-center gap-3">
        <div className="flex w-14 shrink-0 flex-col items-center rounded-lg bg-secondary py-2 text-secondary-foreground">
          <span className="text-label">{nomeDiaCurto(a.data)}</span>
          <span className="text-h3 font-bold leading-none">{a.data.slice(8, 10)}</span>
          <span className="text-label">{MESES[Number(a.data.slice(5, 7)) - 1]}</span>
        </div>
        <div className="flex min-w-0 flex-1 flex-col gap-1">
          <span className="text-body font-medium text-foreground">{a.exame?.nome} · {formatarHora(a.hora)}</span>
          <span className="text-body-sm text-muted-foreground">{loja.unidade} · {formatarData(a.data)}</span>
        </div>
        <StatusBadge status={a.status} />
      </div>
      {a.exame?.orientacao && <p className="rounded bg-muted px-3 py-2 text-body-sm text-muted-foreground">{a.exame.orientacao}</p>}
    </div>
  );
  const vazioAg = <p className="text-body-sm text-muted-foreground">Você ainda não tem exames agendados.</p>;
  const resultados = data.resultados.length === 0
    ? <p className="text-body-sm text-muted-foreground">Seus resultados aparecem aqui depois do exame.</p>
    : <ul className="flex flex-col gap-3">{data.resultados.map((r) => <ResultadoItem key={r.id} r={r} />)}</ul>;

  return (
    <>
      {/* Celular */}
      <div className="flex flex-col gap-6 md:hidden">
        <div>
          <h1 className="text-[22px] font-bold text-foreground">Olá, {primeiro}</h1>
          <p className="text-body-sm text-muted-foreground">Agende seus exames e acompanhe seus resultados</p>
        </div>
        <Link to="/agendar" className="flex items-center gap-3 rounded-2xl bg-gradient-to-r from-primary to-brand p-4 text-primary-foreground shadow-card">
          <span className="flex size-11 shrink-0 items-center justify-center rounded-full bg-primary-foreground/20"><Plus className="size-6" aria-hidden /></span>
          <span className="flex min-w-0 flex-1 flex-col">
            <span className="text-body font-bold">Agendar exame</span>
            <span className="text-body-sm opacity-90">Escolha o exame, o dia e o horário</span>
          </span>
          <ChevronRight className="size-5 shrink-0" aria-hidden />
        </Link>
        <section className="flex flex-col gap-3">
          <h2 className="text-h3 text-foreground">Próximo agendamento</h2>
          {data.agendamentos[0] ? <Agendamento a={data.agendamentos[0]} /> : vazioAg}
        </section>
        <section className="flex flex-col gap-3">
          <h2 className="text-h3 text-foreground">Exames disponíveis</h2>
          <div className="-mx-4 flex snap-x gap-3 overflow-x-auto px-4 pb-1">
            {data.exames.map((e) => (
              <div key={e.id} className={`card-surface flex shrink-0 snap-start flex-col gap-2 p-4 ${data.exames.length > 1 ? "w-[80%]" : "w-full"}`}>
                <span className="text-label text-muted-foreground">{e.categoria}</span>
                <span className="text-body font-bold text-foreground">{e.nome}</span>
                <div className="flex flex-wrap items-center gap-2">
                  {e.selo_preparo && <span className="rounded-full bg-secondary px-3 py-1 text-label font-medium text-secondary-foreground">{e.selo_preparo}</span>}
                  <span className="text-body font-medium text-foreground">{formatarReais(Number(e.preco_padrao))}</span>
                </div>
                <Link to="/agendar" search={{ exame: e.id }} className="mt-1 inline-flex min-h-11 items-center justify-center rounded bg-primary px-4 text-body-sm font-medium text-primary-foreground hover:bg-brand">Agendar</Link>
              </div>
            ))}
          </div>
        </section>
        <section className="flex flex-col gap-3">
          <div className="flex items-center justify-between">
            <h2 className="text-h3 text-foreground">Meus resultados</h2>
            <Link to="/meus-resultados" className="inline-flex min-h-11 items-center text-body-sm font-medium text-brand">Ver todos</Link>
          </div>
          {resultados}
          <AvisoDiagnostico />
        </section>
        <section className="flex flex-col gap-3">
          <h2 className="text-h3 text-foreground">Como funciona</h2>
          <div className="grid grid-cols-3 gap-2">
            {passos.map((p, i) => (
              <div key={p} className="flex flex-col items-center gap-2 rounded-lg bg-card p-2 text-center shadow-card">
                <span className="flex size-8 items-center justify-center rounded-full bg-secondary text-body-sm font-bold text-secondary-foreground">{i + 1}</span>
                <span className="text-label text-foreground">{p}</span>
              </div>
            ))}
          </div>
        </section>
        <p className="text-center text-label text-muted-foreground">por Radar Saúde · {loja.endereco}</p>
      </div>

      {/* Computador */}
      <div className="hidden flex-col gap-8 md:flex">
        <div className="flex items-end justify-between gap-4">
          <div>
            <h1 className="text-h1 text-foreground">Olá, {primeiro}</h1>
            <p className="text-body text-muted-foreground">Agende seus exames e acompanhe seus resultados</p>
          </div>
          <Link to="/agendar" className="inline-flex min-h-11 items-center gap-2 rounded bg-primary px-5 text-body font-medium text-primary-foreground hover:bg-brand"><Plus className="size-5" aria-hidden />Agendar exame</Link>
        </div>
        <section className="grid grid-cols-3 gap-4">
          {passos.map((p, i) => (
            <div key={p} className="card-surface flex items-center gap-4 p-5">
              <span className="text-[40px] font-bold leading-none text-brand">{i + 1}</span>
              <span className="text-body font-medium text-foreground">{p}</span>
            </div>
          ))}
        </section>
        <section className="flex flex-col gap-3">
          <h2 className="text-h3 text-foreground">Exames disponíveis</h2>
          {data.exames.map((e) => (
            <div key={e.id} className="card-surface flex items-center gap-6 p-5">
              <div className="flex min-w-0 flex-1 flex-col gap-1">
                <span className="text-label text-muted-foreground">{e.categoria}</span>
                <span className="text-h3 text-foreground">{e.nome}</span>
                {e.descricao && <span className="text-body-sm text-muted-foreground">{e.descricao}</span>}
              </div>
              {e.selo_preparo && <span className="rounded-full bg-secondary px-3 py-1 text-label font-medium text-secondary-foreground">{e.selo_preparo}</span>}
              <span className="text-h3 text-foreground">{formatarReais(Number(e.preco_padrao))}</span>
              <Link to="/agendar" search={{ exame: e.id }} className="inline-flex min-h-11 items-center rounded bg-primary px-5 text-body-sm font-medium text-primary-foreground hover:bg-brand">Agendar</Link>
            </div>
          ))}
        </section>
        <div className="grid grid-cols-2 gap-6">
          <section className="flex flex-col gap-3">
            <h2 className="text-h3 text-foreground">Próximos agendamentos</h2>
            {data.agendamentos.length ? data.agendamentos.map((a) => <Agendamento key={a.id} a={a} />) : vazioAg}
          </section>
          <section className="flex flex-col gap-3">
            <h2 className="text-h3 text-foreground">Meus resultados</h2>
            {resultados}
            <AvisoDiagnostico />
            <Link to="/meus-resultados" className="inline-flex min-h-11 items-center text-body-sm font-medium text-brand">Ver histórico completo</Link>
          </section>
        </div>
      </div>
    </>
  );
}
