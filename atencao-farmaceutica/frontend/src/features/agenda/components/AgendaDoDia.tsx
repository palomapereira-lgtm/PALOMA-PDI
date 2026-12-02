import { useState } from "react";
import { Carregando } from "@/components/ui/Carregando";
import { Dialog } from "@/components/ui/Dialog";
import { diaSemanaLongo } from "@/lib/formato";
import { useAgenda } from "../hooks/useAgenda";
import { ContadoresDia } from "./ContadoresDia";
import { ErroAoCarregar } from "@/components/ui/ErroAoCarregar";
import { GradeHorarios } from "./GradeHorarios";
import { NavegacaoDia } from "./NavegacaoDia";

type AgendaDoDiaProps = {
  dia: string;
  hoje: string;
  onMudarDia: (dia: string) => void;
};

/** Tela da Agenda: título do dia, navegação, contadores e grade de horários. */
export function AgendaDoDia({ dia, hoje, onMudarDia }: AgendaDoDiaProps) {
  const { agenda, isLoading, error, recarregar, idAtualizando, mudarStatus } = useAgenda(dia);
  const [idParaCancelar, setIdParaCancelar] = useState<string | null>(null);

  function handleConfirmarCancelamento() {
    if (idParaCancelar) void mudarStatus(idParaCancelar, "cancelado");
    setIdParaCancelar(null);
  }

  return (
    <div className="flex flex-col gap-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="text-h2 text-foreground">
          Agenda · {diaSemanaLongo(dia)}, {dia.slice(8, 10)}/{dia.slice(5, 7)}
        </h1>
        <NavegacaoDia dia={dia} hoje={hoje} onMudarDia={onMudarDia} />
      </div>

      <ContadoresDia contadores={agenda?.contadores ?? null} />

      {error && <ErroAoCarregar mensagem={error} onTentarDeNovo={recarregar} />}
      {isLoading && <Carregando />}
      {agenda && (
        <GradeHorarios
          agendamentos={agenda.agendamentos}
          idAtualizando={idAtualizando}
          onFaltou={(id) => void mudarStatus(id, "nao_compareceu")}
          onCancelar={setIdParaCancelar}
        />
      )}

      <Dialog
        isOpen={idParaCancelar !== null}
        title="Cancelar este agendamento?"
        description="O horário ficará livre para outro paciente."
        cancelLabel="Voltar"
        confirmLabel="Cancelar agendamento"
        isDestructive
        onConfirm={handleConfirmarCancelamento}
        onCancel={() => setIdParaCancelar(null)}
      />
    </div>
  );
}
