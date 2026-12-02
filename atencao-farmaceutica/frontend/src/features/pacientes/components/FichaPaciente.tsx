import { useState } from "react";
import { Carregando } from "@/components/ui/Carregando";
import { Dialog } from "@/components/ui/Dialog";
import { Comprovante } from "@/features/comprovante";
import { useFichaPaciente } from "../hooks/useFichaPaciente";
import { CabecalhoFicha } from "./CabecalhoFicha";
import { ErroAoCarregar } from "@/components/ui/ErroAoCarregar";
import { GraficoEvolucao } from "./GraficoEvolucao";
import { ItemHistorico } from "./ItemHistorico";
import { ProximosAgendamentos } from "./ProximosAgendamentos";

type FichaPacienteProps = {
  pacienteId: string;
};

/** Ficha do paciente: cabeçalho, próximos agendamentos, gráficos de evolução e histórico. */
export function FichaPaciente({ pacienteId }: FichaPacienteProps) {
  const { ficha, isLoading, error, isNaoEncontrado, recarregar, isExcluindo, excluirAtendimento } =
    useFichaPaciente(pacienteId);
  const [idParaExcluir, setIdParaExcluir] = useState<string | null>(null);
  const [idComprovante, setIdComprovante] = useState<string | null>(null);

  if (isNaoEncontrado) return <p className="text-body-sm text-muted-foreground">Paciente não encontrado.</p>;
  if (error) return <ErroAoCarregar mensagem={error} onTentarDeNovo={recarregar} />;
  if (isLoading || !ficha) return <Carregando />;

  const { paciente, proximosAgendamentos, atendimentos, series } = ficha;

  function casasDoExame(exameId: string): number {
    return atendimentos.find((atendimento) => atendimento.exame.id === exameId)?.exame.casasDecimais ?? 2;
  }

  async function handleConfirmarExclusao() {
    if (!idParaExcluir) return;
    await excluirAtendimento(idParaExcluir);
    setIdParaExcluir(null);
  }

  return (
    <div className="flex flex-col gap-5">
      <CabecalhoFicha paciente={paciente} />
      <ProximosAgendamentos agendamentos={proximosAgendamentos} />

      {series
        .filter((serie) => serie.pontos.length > 0)
        .map((serie) => (
          <GraficoEvolucao key={serie.exame.id} serie={serie} casasDecimais={casasDoExame(serie.exame.id)} />
        ))}

      <section className="flex flex-col gap-2" aria-labelledby="titulo-historico">
        <h2 id="titulo-historico" className="text-h3 text-foreground">
          Histórico
        </h2>
        {atendimentos.length === 0 ? (
          <p className="text-body-sm text-muted-foreground">Nenhum exame registrado.</p>
        ) : (
          <ul className="flex flex-col gap-2">
            {atendimentos.map((atendimento) => (
              <ItemHistorico
                key={atendimento.id}
                atendimento={atendimento}
                onVerComprovante={() => setIdComprovante(atendimento.id)}
                onExcluir={() => setIdParaExcluir(atendimento.id)}
              />
            ))}
          </ul>
        )}
      </section>

      <Dialog
        isOpen={idParaExcluir !== null}
        title="Excluir este atendimento?"
        description="Esta ação não pode ser desfeita."
        cancelLabel="Voltar"
        confirmLabel="Excluir"
        isDestructive
        isBusy={isExcluindo}
        onConfirm={() => void handleConfirmarExclusao()}
        onCancel={() => setIdParaExcluir(null)}
      />

      {idComprovante && (
        <Comprovante origem="farmacia" atendimentoId={idComprovante} onFechar={() => setIdComprovante(null)} />
      )}
    </div>
  );
}
