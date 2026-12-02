import { createFileRoute, Link } from "@tanstack/react-router";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { useState } from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { toast } from "sonner";
import { supabase } from "@/integrations/supabase/client";
import { APP_TITLE } from "@/config/loja";
import { StatusBadge } from "@/components/StatusBadge";
import { HORARIOS, agoraBrasil, somarDias } from "@/lib/formato";
import { botao, botaoPerigo, botaoPri, botaoSec } from "@/lib/farmacia-dados";
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle } from "@/components/ui/alert-dialog";

export const Route = createFileRoute("/farmaceutico/_area/")({
  head: () => ({ meta: [
    { title: `Agenda · ${APP_TITLE}` }, { name: "description", content: "Agenda de exames da farmácia." },
    { property: "og:title", content: `Agenda · ${APP_TITLE}` }, { property: "og:description", content: "Agenda de exames da farmácia." },
  ] }),
  component: Agenda,
});

const SEMANA = ["domingo", "segunda-feira", "terça-feira", "quarta-feira", "quinta-feira", "sexta-feira", "sábado"];

function Agenda() {
  const hoje = agoraBrasil().data;
  const [dia, setDia] = useState(hoje);
  const [cancelar, setCancelar] = useState<string | null>(null);
  const qc = useQueryClient();
  const q = useQuery({
    queryKey: ["farm", "agenda", dia],
    queryFn: async () => {
      const { data, error } = await supabase.from("agendamento").select("id, hora, status, paciente_id, paciente:paciente_id(nome), exame:exame_id(nome)").eq("data", dia).order("hora");
      if (error) throw error;
      return data ?? [];
    },
  });
  const lista = q.data ?? [];
  const cont = (s: string) => lista.filter((a) => a.status === s).length;

  async function mudar(id: string, status: "nao_compareceu" | "cancelado") {
    const { error } = await supabase.from("agendamento").update({ status }).eq("id", id);
    if (error) { toast.error("Não foi possível atualizar."); return; }
    toast.success(status === "cancelado" ? "Agendamento cancelado. Horário liberado." : "Marcado como não compareceu.");
    qc.invalidateQueries({ queryKey: ["farm"] });
  }

  const dt = new Date(`${dia}T12:00:00Z`);
  const titulo = `${SEMANA[dt.getUTCDay()]}, ${dia.slice(8, 10)}/${dia.slice(5, 7)}`;

  return (
    <div className="mx-auto flex max-w-4xl flex-col gap-5 p-4 md:p-8">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="text-h2 text-foreground">Agenda · <span className="capitalize">{titulo}</span></h1>
        <div className="flex items-center gap-2">
          <button aria-label="Dia anterior" onClick={() => setDia(somarDias(dia, -1))} className={`${botaoSec} px-3`}><ChevronLeft className="size-5" /></button>
          <button onClick={() => setDia(hoje)} className={dia === hoje ? botaoPri : botaoSec}>Hoje</button>
          <button aria-label="Próximo dia" onClick={() => setDia(somarDias(dia, 1))} className={`${botaoSec} px-3`}><ChevronRight className="size-5" /></button>
          <input type="date" aria-label="Escolher data" value={dia} onChange={(e) => e.target.value && setDia(e.target.value)}
            className="min-h-11 rounded border border-input bg-card px-2 text-body-sm text-foreground" />
        </div>
      </div>
      <div className="grid grid-cols-3 gap-3">
        {[["Agendados", cont("agendado")], ["Realizados", cont("realizado")], ["Não compareceram", cont("nao_compareceu")]].map(([k, v]) => (
          <div key={k} className="card-surface flex flex-col gap-1 p-4">
            <span className="text-label text-muted-foreground">{k}</span>
            <span className="text-h2 text-foreground">{v}</span>
          </div>
        ))}
      </div>
      {q.isLoading ? <p className="text-body-sm text-muted-foreground">Carregando…</p> : (
        <ul className="card-surface divide-y divide-border">
          {HORARIOS.map((h) => {
            const doHorario = lista.filter((a) => a.hora.slice(0, 5) === h);
            const ocupado = doHorario.some((a) => a.status !== "cancelado");
            return (
              <li key={h} className="flex gap-4 px-4 py-3">
                <span className="w-12 shrink-0 pt-1 text-body font-medium text-foreground">{h}</span>
                <div className="flex min-w-0 flex-1 flex-col gap-3">
                  {doHorario.map((a) => (
                    <div key={a.id} className="flex flex-col gap-2 lg:flex-row lg:items-center lg:justify-between">
                      <div className="flex min-w-0 flex-wrap items-center gap-2">
                        <Link to="/farmaceutico/pacientes/$id" params={{ id: a.paciente_id }} className="text-body font-medium text-foreground hover:text-brand">{a.paciente?.nome}</Link>
                        <span className="text-body-sm text-muted-foreground">· {a.exame?.nome}</span>
                        <StatusBadge status={a.status} />
                      </div>
                      {a.status === "agendado" && (
                        <div className="flex flex-wrap gap-2">
                          <Link to="/farmaceutico/pacientes/$id/atendimentos/novo" params={{ id: a.paciente_id }} search={{ agendamento: a.id }} className={botaoPri}>Registrar resultado</Link>
                          <button onClick={() => mudar(a.id, "nao_compareceu")} className={botaoSec}>Faltou</button>
                          <button onClick={() => setCancelar(a.id)} className={botaoPerigo}>Cancelar</button>
                        </div>
                      )}
                    </div>
                  ))}
                  {!ocupado && <span className="pt-1 text-body-sm text-subtle-foreground">Livre</span>}
                </div>
              </li>
            );
          })}
        </ul>
      )}
      <AlertDialog open={!!cancelar} onOpenChange={(o) => !o && setCancelar(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Cancelar este agendamento?</AlertDialogTitle>
            <AlertDialogDescription>O horário ficará livre para outro paciente.</AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel className={botao}>Voltar</AlertDialogCancel>
            <AlertDialogAction className={`${botao} bg-destructive text-destructive-foreground hover:bg-destructive`} onClick={() => { if (cancelar) mudar(cancelar, "cancelado"); setCancelar(null); }}>Cancelar agendamento</AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}
