import { useEffect, useState } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { supabase } from "@/integrations/supabase/client";
import { campo, rotulo } from "@/components/AuthShell";
import { AvisoDiagnostico } from "@/components/AvisoDiagnostico";
import { formatarNumero } from "@/lib/formato";
import { botaoPri, botaoSec, deLocal, lojaId, paraLocal } from "@/lib/farmacia-dados";

type Props = { pacienteId: string; agendamentoId?: string | undefined; atendimentoId?: string | undefined; aoTerminar: () => void };

export function AtendimentoForm({ pacienteId, agendamentoId, atendimentoId, aoTerminar }: Props) {
  const qc = useQueryClient();
  const dados = useQuery({
    queryKey: ["farm", "form-atendimento", pacienteId, agendamentoId, atendimentoId],
    queryFn: async () => {
      const [p, ex, ag, at, lj] = await Promise.all([
        supabase.from("paciente").select("id, nome, cpf").eq("id", pacienteId).single(),
        supabase.from("exame").select("*").order("nome"),
        agendamentoId ? supabase.from("agendamento").select("id, data, hora, exame_id").eq("id", agendamentoId).maybeSingle() : Promise.resolve({ data: null }),
        atendimentoId ? supabase.from("atendimento").select("*").eq("id", atendimentoId).maybeSingle() : Promise.resolve({ data: null }),
        lojaId(),
      ]);
      if (p.error) throw p.error;
      return { paciente: p.data, exames: ex.data ?? [], agendamento: ag.data, atendimento: at.data, lojaId: lj };
    },
  });
  const [exameId, setExameId] = useState("");
  const [quando, setQuando] = useState("");
  const [resultado, setResultado] = useState("");
  const [valor, setValor] = useState("");
  const [obs, setObs] = useState("");
  const [erro, setErro] = useState("");
  const [salvando, setSalvando] = useState(false);

  useEffect(() => {
    const d = dados.data; if (!d) return;
    const ativos = d.exames.filter((e) => e.ativo);
    if (d.atendimento) {
      const a = d.atendimento;
      const e = d.exames.find((x) => x.id === a.exame_id);
      setExameId(a.exame_id); setQuando(paraLocal(a.realizado_em));
      setResultado(formatarNumero(Number(a.valor_resultado), e?.casas_decimais ?? 0).replace(/\./g, ""));
      setValor(Number(a.valor_cobrado).toFixed(2).replace(".", ",")); setObs(a.observacao ?? "");
    } else {
      const eid = d.agendamento?.exame_id ?? ativos[0]?.id ?? "";
      const e = d.exames.find((x) => x.id === eid);
      setExameId(eid);
      const agora = paraLocal(new Date());
      const doAg = d.agendamento ? `${d.agendamento.data}T${d.agendamento.hora.slice(0, 5)}` : agora;
      setQuando(doAg > agora ? agora : doAg);
      setValor(Number(e?.preco_padrao ?? 0).toFixed(2).replace(".", ","));
    }
  }, [dados.data]);

  if (dados.isLoading) return <p className="text-body-sm text-muted-foreground">Carregando…</p>;
  if (!dados.data) return <p className="text-body-sm text-muted-foreground">Não foi possível carregar.</p>;
  const d = dados.data;
  const opcoes = d.exames.filter((e) => e.ativo || e.id === exameId);
  const exame = d.exames.find((e) => e.id === exameId);
  const agora = paraLocal(new Date());
  const num = (s: string) => Number(s.replace(/\./g, "").replace(",", "."));

  async function salvar(ev: React.FormEvent) {
    ev.preventDefault(); setErro("");
    if (!exame) return setErro("Escolha o exame.");
    const r = num(resultado), v = num(valor);
    if (!resultado.trim() || Number.isNaN(r)) return setErro("Informe o resultado.");
    if (r < Number(exame.faixa_min) || r > Number(exame.faixa_max)) return setErro(`O resultado deve estar entre ${formatarNumero(Number(exame.faixa_min), exame.casas_decimais)} e ${formatarNumero(Number(exame.faixa_max), exame.casas_decimais)} ${exame.unidade}.`);
    if (!quando || quando > agora) return setErro("A data e hora não podem ser no futuro.");
    if (Number.isNaN(v) || v < 0) return setErro("Informe um valor igual ou maior que zero.");
    setSalvando(true);
    const { data: u } = await supabase.auth.getUser();
    const linha = {
      exame_id: exame.id, valor_resultado: Number(r.toFixed(exame.casas_decimais)), realizado_em: deLocal(quando),
      valor_cobrado: v, observacao: obs.trim() || null,
    };
    let error;
    if (d.atendimento) ({ error } = await supabase.from("atendimento").update(linha).eq("id", d.atendimento.id));
    else {
      ({ error } = await supabase.from("atendimento").insert({ ...linha, paciente_id: pacienteId, loja_id: d.lojaId, agendamento_id: agendamentoId ?? null, farmaceutico_id: u.user?.id ?? null }));
      if (!error && agendamentoId) ({ error } = await supabase.from("agendamento").update({ status: "realizado" }).eq("id", agendamentoId));
    }
    setSalvando(false);
    if (error) return setErro("Não foi possível salvar. Tente novamente.");
    qc.invalidateQueries({ queryKey: ["farm"] });
    toast.success(d.atendimento ? "Atendimento atualizado." : "Resultado registrado.");
    aoTerminar();
  }

  return (
    <form onSubmit={salvar} className="card-surface flex flex-col gap-4 p-5">
      <div className="flex flex-col gap-1">
        <span className="text-label text-muted-foreground">Paciente</span>
        <span className="text-body font-bold text-foreground">{d.paciente.nome}</span>
      </div>
      <div className="grid gap-4 sm:grid-cols-2">
        <label className={rotulo}>Exame
          <select className={campo} value={exameId} disabled={!!d.agendamento && !d.atendimento} onChange={(e) => setExameId(e.target.value)}>
            {opcoes.map((e) => <option key={e.id} value={e.id}>{e.nome}</option>)}
          </select>
        </label>
        <label className={rotulo}>Data e hora
          <input type="datetime-local" className={campo} value={quando} max={agora} onChange={(e) => setQuando(e.target.value)} required />
        </label>
      </div>
      {exame && (
        <label className={`${rotulo} rounded-lg border-2 border-primary bg-secondary p-4`}>
          <span className="text-h3 text-foreground">Resultado ({exame.unidade})</span>
          <span className="flex items-center gap-2">
            <input inputMode="decimal" autoFocus className={`${campo} text-h2`} value={resultado} onChange={(e) => setResultado(e.target.value.replace(/[^\d,]/g, ""))}
              placeholder={formatarNumero(0, exame.casas_decimais)} required />
            <span className="text-body font-medium text-foreground">{exame.unidade}</span>
          </span>
          <span className="text-label font-normal text-muted-foreground">
            {exame.casas_decimais} casa(s) decimal(is) · entre {formatarNumero(Number(exame.faixa_min), exame.casas_decimais)} e {formatarNumero(Number(exame.faixa_max), exame.casas_decimais)}
          </span>
        </label>
      )}
      <label className={rotulo}>Valor cobrado (R$)
        <input inputMode="decimal" className={campo} value={valor} onChange={(e) => setValor(e.target.value.replace(/[^\d,]/g, ""))} required />
      </label>
      <label className={rotulo}>Observação (opcional)
        <textarea className={`${campo} min-h-20 py-2`} maxLength={500} value={obs} onChange={(e) => setObs(e.target.value)} />
        <span className="text-label font-normal text-subtle-foreground">{obs.length}/500</span>
      </label>
      <AvisoDiagnostico />
      {erro && <p role="alert" className="rounded bg-warning-bg px-3 py-2 text-body-sm text-warning-fg">{erro}</p>}
      <div className="flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
        <button type="button" onClick={aoTerminar} className={botaoSec}>Voltar</button>
        <button disabled={salvando} className={botaoPri}>{d.atendimento ? "Salvar alterações" : "Salvar resultado"}</button>
      </div>
    </form>
  );
}
