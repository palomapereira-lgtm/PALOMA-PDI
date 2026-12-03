import { useEffect, useRef } from "react";
import { enderecoDaLoja, useLojaAtual } from "@/features/loja";
import { useAgendarExame } from "../hooks/useAgendarExame";
import { AgendamentoConcluido } from "./AgendamentoConcluido";
import { EtapaConfirmar } from "./EtapaConfirmar";
import { EtapaDiaHorario } from "./EtapaDiaHorario";
import { EtapaExame } from "./EtapaExame";
import { IndicadorEtapas } from "./IndicadorEtapas";

type AssistenteAgendamentoProps = {
  /** Exame vindo de `?exame=<id>`: começa na etapa 2. */
  exameInicial: string | null;
};

/** Assistente "Agendar exame": exame → dia e horário → confirmar → sucesso. */
export function AssistenteAgendamento({ exameInicial }: AssistenteAgendamentoProps) {
  const assistente = useAgendarExame(exameInicial);
  const { loja } = useLojaAtual();
  const raizRef = useRef<HTMLDivElement>(null);
  const etapaAnterior = useRef(assistente.etapa);

  // Ao trocar de etapa, leva o foco para o título da nova etapa (teclado e leitor de tela).
  useEffect(() => {
    if (etapaAnterior.current === assistente.etapa) return;
    etapaAnterior.current = assistente.etapa;
    raizRef.current?.querySelector<HTMLElement>("h2[tabindex='-1']")?.focus();
  }, [assistente.etapa]);

  const unidade = loja ? `${loja.bandeira.nome} · ${loja.nome}` : "";
  const endereco = loja ? enderecoDaLoja(loja) : "";

  if (assistente.criado) {
    return <AgendamentoConcluido agendamento={assistente.criado} unidade={loja?.nome ?? ""} endereco={endereco} />;
  }

  const { etapa, exame, dia, hora } = assistente;
  return (
    <div ref={raizRef} className="mx-auto flex w-full max-w-3xl flex-col gap-6">
      <h1 className="text-h2 font-bold text-foreground md:text-h1 md:font-bold">Agendar exame</h1>
      <IndicadorEtapas etapa={etapa} />
      {assistente.erro && (
        <p role="alert" className="rounded-xl bg-warning px-3 py-2 text-body-sm text-warning-foreground">
          {assistente.erro}
        </p>
      )}

      {etapa === 1 && (
        <EtapaExame
          exames={assistente.exames.data}
          isLoading={assistente.exames.isLoading}
          error={assistente.exames.error}
          exameId={assistente.exameId}
          onTentarDeNovo={assistente.exames.recarregar}
          onEscolher={assistente.escolherExame}
        />
      )}

      {etapa === 2 && (
        <EtapaDiaHorario
          nomeExame={exame?.nome ?? null}
          dias={assistente.dias}
          dia={dia}
          horarios={assistente.horarios}
          hora={hora}
          canContinuar={Boolean(exame && hora)}
          onEscolherDia={assistente.escolherDia}
          onEscolherHora={assistente.escolherHora}
          onVoltar={assistente.voltar}
          onContinuar={assistente.continuar}
        />
      )}

      {etapa === 3 && exame && dia && hora && (
        <EtapaConfirmar
          nomeExame={exame.nome}
          orientacao={exame.orientacao}
          dia={dia}
          hora={hora}
          unidade={unidade}
          endereco={endereco}
          isSalvando={assistente.isSalvando}
          onVoltar={assistente.voltar}
          onConfirmar={() => void assistente.confirmar()}
        />
      )}
    </div>
  );
}
