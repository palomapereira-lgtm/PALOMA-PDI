import { Button } from "@/components/ui/Button";
import { Carregando } from "@/components/ui/Carregando";
import type { DiaDisponivel } from "../types";
import { ErroAoCarregar } from "@/components/ui/ErroAoCarregar";
import { GradeHorarios } from "./GradeHorarios";
import { SeletorDia } from "./SeletorDia";

type Consulta<T> = { data: T | null; isLoading: boolean; error: string | null; recarregar: () => void };

type EtapaDiaHorarioProps = {
  nomeExame: string | null;
  dias: Consulta<DiaDisponivel[]>;
  dia: string | null;
  horarios: Consulta<string[]>;
  hora: string | null;
  canContinuar: boolean;
  onEscolherDia: (data: string) => void;
  onEscolherHora: (hora: string) => void;
  onVoltar: () => void;
  onContinuar: () => void;
};

/** Etapa 2 — "Escolha o dia e o horário · <exame>". */
export function EtapaDiaHorario({
  nomeExame,
  dias,
  dia,
  horarios,
  hora,
  canContinuar,
  onEscolherDia,
  onEscolherHora,
  onVoltar,
  onContinuar,
}: EtapaDiaHorarioProps) {
  function renderizarHorarios() {
    if (dias.error) return <ErroAoCarregar mensagem={dias.error} onTentarDeNovo={dias.recarregar} />;
    if (horarios.error) return <ErroAoCarregar mensagem={horarios.error} onTentarDeNovo={horarios.recarregar} />;
    if (dias.isLoading || horarios.isLoading || !horarios.data) return <Carregando texto="Carregando horários…" />;
    if (horarios.data.length === 0) {
      return <p className="text-body-sm text-muted-foreground">Não há horários livres neste dia.</p>;
    }
    return <GradeHorarios horarios={horarios.data} horaSelecionada={hora} onEscolher={onEscolherHora} />;
  }

  return (
    <section className="flex flex-col gap-4" aria-labelledby="etapa-dia-titulo">
      <h2 id="etapa-dia-titulo" tabIndex={-1} className="text-h3 font-bold text-balance text-foreground outline-none">
        Escolha o dia e o horário{nomeExame ? ` · ${nomeExame}` : ""}
      </h2>
      {dias.data && <SeletorDia dias={dias.data} diaSelecionado={dia} onEscolher={onEscolherDia} />}
      <div aria-live="polite">{renderizarHorarios()}</div>
      <div className="flex gap-2">
        <Button variant="secondary" size="lg" className="flex-1 rounded-xl px-4" onClick={onVoltar}>
          Voltar
        </Button>
        <Button size="lg" className="flex-1 rounded-xl px-4 font-bold" onClick={onContinuar} disabled={!canContinuar}>
          Continuar
        </Button>
      </div>
    </section>
  );
}
