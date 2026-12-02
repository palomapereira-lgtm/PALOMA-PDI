import { createFileRoute, Link } from "@tanstack/react-router";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { useState } from "react";
import { Pencil, Plus, Trash2 } from "lucide-react";
import { toast } from "sonner";
import { CartesianGrid, Line, LineChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import { supabase } from "@/integrations/supabase/client";
import { APP_TITLE } from "@/config/loja";
import { AvisoDiagnostico } from "@/components/AvisoDiagnostico";
import { BotaoComprovante } from "@/components/Comprovante";
import { StatusBadge } from "@/components/StatusBadge";
import { agoraBrasil, formatarData, formatarHora, formatarNumero, formatarReais, mascaraCelular } from "@/lib/formato";
import { botao, botaoPri, botaoSec, idade, paraLocal } from "@/lib/farmacia-dados";
import { seloConta, seloCronico } from "@/components/farmacia/Selos";
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle } from "@/components/ui/alert-dialog";

export const Route = createFileRoute("/farmaceutico/_area/pacientes/$id/")({
  head: () => ({ meta: [
    { title: `Ficha do paciente · ${APP_TITLE}` }, { name: "description", content: "Ficha, agendamentos e histórico do paciente." },
    { property: "og:title", content: `Ficha do paciente · ${APP_TITLE}` }, { property: "og:description", content: "Ficha, agendamentos e histórico do paciente." },
  ] }),
  component: Ficha,
});

function Ficha() {
  const { id } = Route.useParams();
  const qc = useQueryClient();
  const [excluir, setExcluir] = useState<{ id: string; agendamento_id: string | null } | null>(null);
  const hoje = agoraBrasil().data;
  const q = useQuery({
    queryKey: ["farm", "ficha", id],
    queryFn: async () => {
      const [p, ag, at] = await Promise.all([
        supabase.from("paciente").select("*").eq("id", id).single(),
        supabase.from("agendamento").select("id, data, hora, status, exame:exame_id(nome)").eq("paciente_id", id).eq("status", "agendado").gte("data", hoje).order("data").order("hora"),
        supabase.from("atendimento").select("id, agendamento_id, valor_resultado, valor_cobrado, realizado_em, observacao, exame:exame_id(id, nome, unidade, casas_decimais)").eq("paciente_id", id).order("realizado_em", { ascending: false }),
      ]);
      if (p.error) throw p.error;
      return { p: p.data, ag: ag.data ?? [], at: at.data ?? [] };
    },
  });

  async function confirmarExclusao() {
    if (!excluir) return;
    const { error } = await supabase.from("atendimento").delete().eq("id", excluir.id);
    if (!error && excluir.agendamento_id) await supabase.from("agendamento").update({ status: "agendado" }).eq("id", excluir.agendamento_id);
    setExcluir(null);
    if (error) { toast.error("Não foi possível excluir."); return; }
    toast.success("Atendimento excluído.");
    qc.invalidateQueries({ queryKey: ["farm"] });
  }

  if (q.isLoading) return <p className="p-8 text-body-sm text-muted-foreground">Carregando…</p>;
  if (!q.data) return <p className="p-8 text-body-sm text-muted-foreground">Paciente não encontrado.</p>;
  const { p, ag, at } = q.data;
  const porExame = new Map<string, { nome: string; unidade: string; casas: number; pontos: { data: string; valor: number }[] }>();
  [...at].reverse().forEach((a) => {
    if (!a.exame) return;
    const g = porExame.get(a.exame.id) ?? { nome: a.exame.nome, unidade: a.exame.unidade, casas: a.exame.casas_decimais, pontos: [] };
    const d = paraLocal(a.realizado_em).slice(0, 10);
    g.pontos.push({ data: `${d.slice(8, 10)}/${d.slice(5, 7)}/${d.slice(2, 4)}`, valor: Number(a.valor_resultado) });
    porExame.set(a.exame.id, g);
  });

  return (
    <div className="mx-auto flex max-w-4xl flex-col gap-5 p-4 md:p-8">
      <section className="card-surface flex flex-col gap-3 p-5">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div className="flex flex-col gap-1">
            <h1 className="text-h2 text-foreground">{p.nome}</h1>
            <span className="text-body-sm text-muted-foreground">{idade(p.nascimento)} anos · {p.celular ? mascaraCelular(p.celular) : "Sem telefone"}</span>
          </div>
          <Link to="/farmaceutico/pacientes/$id/atendimentos/novo" params={{ id }} className={botaoPri}><Plus className="size-4" />Registrar exame</Link>
        </div>
        <div className="flex flex-wrap gap-2">{p.cronico && seloCronico}{seloConta(!!p.user_id)}</div>
        <AvisoDiagnostico />
      </section>

      <section className="flex flex-col gap-2">
        <h2 className="text-h3 text-foreground">Próximos agendamentos</h2>
        {ag.length === 0 ? <p className="text-body-sm text-muted-foreground">Nenhum agendamento futuro.</p> : (
          <ul className="flex flex-col gap-2">
            {ag.map((a) => (
              <li key={a.id} className="card-surface flex flex-wrap items-center justify-between gap-2 p-4">
                <span className="text-body text-foreground">{formatarData(a.data)} · {formatarHora(a.hora)} · {a.exame?.nome}</span>
                <StatusBadge status={a.status} />
              </li>
            ))}
          </ul>
        )}
      </section>

      {[...porExame.entries()].map(([eid, g]) => (
        <section key={eid} className="card-surface flex flex-col gap-3 p-5">
          <h2 className="text-h3 text-foreground">Evolução · {g.nome} ({g.unidade})</h2>
          <div className="h-56 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={g.pontos} margin={{ top: 8, right: 12, left: -12, bottom: 0 }}>
                <CartesianGrid stroke="var(--border)" strokeDasharray="3 3" />
                <XAxis dataKey="data" tick={{ fontSize: 12, fill: "var(--muted-foreground)" }} />
                <YAxis tick={{ fontSize: 12, fill: "var(--muted-foreground)" }} />
                <Tooltip formatter={(v: number) => [`${formatarNumero(v, g.casas)} ${g.unidade}`, g.nome]} />
                <Line type="monotone" dataKey="valor" stroke="var(--brand)" strokeWidth={2} dot={{ r: 4, fill: "var(--brand)" }} />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </section>
      ))}

      <section className="flex flex-col gap-2">
        <h2 className="text-h3 text-foreground">Histórico</h2>
        {at.length === 0 ? <p className="text-body-sm text-muted-foreground">Nenhum exame registrado.</p> : (
          <ul className="flex flex-col gap-2">
            {at.map((a) => (
              <li key={a.id} className="card-surface flex flex-col gap-2 p-4 sm:flex-row sm:items-center sm:justify-between">
                <span className="flex flex-col">
                  <span className="text-body font-medium text-foreground">{a.exame?.nome} · {formatarNumero(Number(a.valor_resultado), a.exame?.casas_decimais ?? 0)} {a.exame?.unidade}</span>
                  <span className="text-body-sm text-muted-foreground">{formatarData(paraLocal(a.realizado_em))} {paraLocal(a.realizado_em).slice(11)} · {formatarReais(Number(a.valor_cobrado))}</span>
                  {a.observacao && <span className="text-body-sm text-muted-foreground">{a.observacao}</span>}
                </span>
                <span className="flex flex-wrap gap-2">
                  <BotaoComprovante atendimentoId={a.id} />
                  <Link to="/farmaceutico/pacientes/$id/atendimentos/$atendimentoId/editar" params={{ id, atendimentoId: a.id }} className={botaoSec}><Pencil className="size-4" />Editar</Link>
                  <button onClick={() => setExcluir({ id: a.id, agendamento_id: a.agendamento_id })} className={`${botao} text-destructive hover:bg-muted`}><Trash2 className="size-4" />Excluir</button>
                </span>
              </li>
            ))}
          </ul>
        )}
      </section>

      <AlertDialog open={!!excluir} onOpenChange={(o) => !o && setExcluir(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Excluir este atendimento?</AlertDialogTitle>
            <AlertDialogDescription>Esta ação não pode ser desfeita.</AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel className={botao}>Voltar</AlertDialogCancel>
            <AlertDialogAction className={`${botao} bg-destructive text-destructive-foreground hover:bg-destructive`} onClick={confirmarExclusao}>Excluir</AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}
