import { Plus } from "lucide-react";
import { ButtonLink } from "@/components/ui/ButtonLink";
import { TEMPO_AGENDAR, listaDeExames } from "../passos";
import type { ProximoAgendamento } from "../types";
import { ProximoExame } from "./ProximoExame";

type BlocoAgendarProps = {
  nomesExames: string[];
  proximo: ProximoAgendamento | null;
  seloPreparoProximo: string | null;
};

/**
 * Bloco de destaque do Início (o único da tela): convite para agendar, botão branco grande
 * e o próximo exame (ou o convite para o primeiro). Duas colunas a partir do tablet.
 */
export function BlocoAgendar({ nomesExames, proximo, seloPreparoProximo }: BlocoAgendarProps) {
  return (
    <section
      aria-labelledby="inicio-agendar-titulo"
      className="relative isolate grid gap-4 overflow-hidden rounded-2xl bg-linear-135 from-brand to-primary p-5 text-primary-foreground shadow-card md:grid-cols-[1.2fr_1fr] md:items-center md:gap-8 md:rounded-3xl md:p-8"
    >
      <span
        aria-hidden
        className="absolute -top-16 -right-16 -z-10 size-56 rounded-full bg-primary-foreground/10 md:size-72"
      />
      <div className="flex flex-col gap-2">
        <h2 id="inicio-agendar-titulo" className="text-h3 leading-tight font-bold md:text-[1.75rem]">
          Agende seu exame na farmácia
        </h2>
        <p className="text-body opacity-95">
          {listaDeExames(nomesExames)} {TEMPO_AGENDAR}
        </p>
      </div>
      <div className="flex flex-col gap-3 md:gap-4">
        <ButtonLink to="/agendar" variant="inverso" size="xl" className="w-full">
          <Plus className="size-5" strokeWidth={2.5} aria-hidden />
          Agendar exame
        </ButtonLink>
        <ProximoExame agendamento={proximo} seloPreparo={seloPreparoProximo} />
      </div>
    </section>
  );
}
