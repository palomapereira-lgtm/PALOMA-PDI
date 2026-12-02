import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { FileText, Printer, X } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { loja, responsavelTecnico } from "@/config/loja";
import { agoraBrasil, formatarData, formatarNumero, soDigitos } from "@/lib/formato";
import { AvisoDiagnostico } from "@/components/AvisoDiagnostico";

const cpfMascarado = (cpf: string) => { const d = soDigitos(cpf).padStart(11, "0"); return `***.${d.slice(3, 6)}.${d.slice(6, 9)}-**`; };

export function BotaoComprovante({ atendimentoId }: { atendimentoId: string }) {
  const [aberto, setAberto] = useState(false);
  return (
    <>
      <button type="button" onClick={() => setAberto(true)} className="inline-flex min-h-11 items-center gap-2 rounded bg-secondary px-4 text-body-sm font-medium text-secondary-foreground hover:bg-accent">
        <FileText className="size-4" aria-hidden />Ver comprovante
      </button>
      {aberto && <Comprovante atendimentoId={atendimentoId} aoFechar={() => setAberto(false)} />}
    </>
  );
}

function Comprovante({ atendimentoId, aoFechar }: { atendimentoId: string; aoFechar: () => void }) {
  // RLS garante que o paciente só lê os próprios atendimentos.
  const q = useQuery({
    queryKey: ["comprovante", atendimentoId],
    queryFn: async () => {
      const { data, error } = await supabase.from("atendimento")
        .select("id, valor_resultado, realizado_em, observacao, exame:exame_id(nome, unidade, casas_decimais), paciente:paciente_id(nome, cpf, nascimento)")
        .eq("id", atendimentoId).maybeSingle();
      if (error) throw error;
      return data;
    },
  });
  const a = q.data;
  const quando = a ? agoraBrasil(new Date(a.realizado_em)) : null;
  const Linha = ({ r, v }: { r: string; v: string }) => (
    <div className="flex flex-col gap-0.5 sm:flex-row sm:gap-2"><dt className="text-body-sm text-muted-foreground sm:w-48 sm:shrink-0">{r}</dt><dd className="text-body text-foreground">{v}</dd></div>
  );
  return (
    <div id="comprovante" role="dialog" aria-modal="true" aria-label="Declaração de Serviço Farmacêutico" className="fixed inset-0 z-[60] overflow-y-auto bg-background">
      <div className="mx-auto flex max-w-[210mm] flex-col gap-4 p-4 md:p-8">
        <div className="flex flex-wrap justify-end gap-2 print:hidden">
          <button type="button" onClick={() => window.print()} disabled={!a} className="inline-flex min-h-11 items-center gap-2 rounded bg-primary px-4 text-body-sm font-medium text-primary-foreground hover:bg-brand disabled:opacity-50"><Printer className="size-4" aria-hidden />Imprimir / salvar PDF</button>
          <button type="button" onClick={aoFechar} className="inline-flex min-h-11 items-center gap-2 rounded bg-secondary px-4 text-body-sm font-medium text-secondary-foreground"><X className="size-4" aria-hidden />Fechar</button>
        </div>
        {q.isLoading ? <p className="text-body-sm text-muted-foreground">Carregando…</p>
          : !a || !quando ? <p className="text-body-sm text-muted-foreground">Comprovante não encontrado.</p>
          : (
          <article className="card-surface flex flex-col gap-5 p-6 print:border-0 print:shadow-none">
            <header className="flex flex-col gap-2 border-b border-border pb-4">
              <img src={loja.bandeira.logo} alt={loja.bandeira.nome} className="h-10 w-auto self-start object-contain" />
              <span className="text-body font-medium text-foreground">{loja.bandeira.nome} · {loja.unidade}</span>
              <span className="text-body-sm text-muted-foreground">{loja.endereco}</span>
            </header>
            <h1 className="text-h2 text-foreground">Declaração de Serviço Farmacêutico</h1>
            <section className="flex flex-col gap-2">
              <h2 className="text-h3 text-foreground">Paciente</h2>
              <dl className="flex flex-col gap-2">
                <Linha r="Nome" v={a.paciente?.nome ?? ""} />
                <Linha r="CPF" v={cpfMascarado(a.paciente?.cpf ?? "")} />
                <Linha r="Data de nascimento" v={a.paciente?.nascimento ? formatarData(a.paciente.nascimento) : ""} />
              </dl>
            </section>
            <section className="flex flex-col gap-2">
              <h2 className="text-h3 text-foreground">Serviço</h2>
              <dl className="flex flex-col gap-2">
                <Linha r="Serviço" v="Exame de análises clínicas — triagem" />
                <Linha r="Exame" v={a.exame?.nome ?? ""} />
                <Linha r="Resultado" v={`${formatarNumero(Number(a.valor_resultado), a.exame?.casas_decimais ?? 0)} ${a.exame?.unidade ?? ""}`} />
                <Linha r="Data e hora da realização" v={`${formatarData(quando.data)} às ${String(Math.floor(quando.minutos / 60)).padStart(2, "0")}:${String(quando.minutos % 60).padStart(2, "0")}`} />
                {a.observacao && <Linha r="Observação" v={a.observacao} />}
              </dl>
            </section>
            <section className="flex flex-col gap-2">
              <h2 className="text-h3 text-foreground">Farmacêutico responsável</h2>
              <dl className="flex flex-col gap-2">
                <Linha r="Nome" v={responsavelTecnico.nome} />
                <Linha r="Registro" v={responsavelTecnico.crf} />
              </dl>
            </section>
            <AvisoDiagnostico className="border border-border py-3 text-center text-body-sm font-bold" />
            <footer className="border-t border-border pt-3 text-center text-label text-muted-foreground">Versão de teste — dados fictícios · por Radar Saúde</footer>
          </article>
        )}
      </div>
    </div>
  );
}
