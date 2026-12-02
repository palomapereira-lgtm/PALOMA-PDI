import { Plus } from "lucide-react";
import { AvisoDiagnostico } from "@/components/layout/AvisoDiagnostico";
import { ButtonLink } from "@/components/ui/ButtonLink";
import { Card } from "@/components/ui/Card";
import { TextLink } from "@/components/ui/TextLink";
import { PASSOS, SEM_AGENDAMENTOS, SUBTITULO_INICIO } from "../passos";
import type { DadosInicio } from "../types";
import { CartaoAgendamento } from "./CartaoAgendamento";
import { LinhaExame } from "./LinhaExame";
import { ListaResultadosRecentes } from "./ListaResultadosRecentes";

type InicioComputadorProps = {
  dados: DadosInicio;
  unidade: string;
};

/** Tela Início no computador: passos em cartões, exames em linhas e duas colunas (agendamentos e resultados). */
export function InicioComputador({ dados, unidade }: InicioComputadorProps) {
  return (
    <div className="hidden flex-col gap-8 md:flex">
      <div className="flex items-end justify-between gap-4">
        <div>
          <h1 className="text-h1 text-foreground">Olá, {dados.primeiroNome}</h1>
          <p className="text-body text-muted-foreground">{SUBTITULO_INICIO}</p>
        </div>
        <ButtonLink to="/agendar" className="px-5">
          <Plus className="size-5" aria-hidden />
          Agendar exame
        </ButtonLink>
      </div>

      <ol className="grid grid-cols-3 gap-4" aria-label="Como funciona">
        {PASSOS.map((passo, indice) => (
          <li key={passo}>
            <Card className="flex h-full items-center gap-4 p-5">
              <span className="text-[40px] leading-none font-bold text-brand" aria-hidden>
                {indice + 1}
              </span>
              <span className="text-body font-medium text-foreground">{passo}</span>
            </Card>
          </li>
        ))}
      </ol>

      <section className="flex flex-col gap-3" aria-labelledby="inicio-computador-exames">
        <h2 id="inicio-computador-exames" className="text-h3 text-foreground">
          Exames disponíveis
        </h2>
        {dados.exames.length === 0 ? (
          <p className="text-body-sm text-muted-foreground">Nenhum exame disponível no momento.</p>
        ) : (
          <ul className="flex flex-col gap-3">
            {dados.exames.map((exame) => (
              <LinhaExame key={exame.id} exame={exame} />
            ))}
          </ul>
        )}
      </section>

      <div className="grid grid-cols-2 gap-6">
        <section className="flex flex-col gap-3" aria-labelledby="inicio-computador-agendamentos">
          <h2 id="inicio-computador-agendamentos" className="text-h3 text-foreground">
            Próximos agendamentos
          </h2>
          {dados.agendamentos.length === 0 ? (
            <p className="text-body-sm text-muted-foreground">{SEM_AGENDAMENTOS}</p>
          ) : (
            <ul className="flex flex-col gap-3">
              {dados.agendamentos.map((agendamento) => (
                <li key={agendamento.id}>
                  <CartaoAgendamento agendamento={agendamento} unidade={unidade} />
                </li>
              ))}
            </ul>
          )}
        </section>
        <section className="flex flex-col gap-3" aria-labelledby="inicio-computador-resultados">
          <h2 id="inicio-computador-resultados" className="text-h3 text-foreground">
            Meus resultados
          </h2>
          <ListaResultadosRecentes resultados={dados.resultados} />
          <AvisoDiagnostico />
          <TextLink to="/meus-resultados" className="self-start text-body-sm">
            Ver histórico completo
          </TextLink>
        </section>
      </div>
    </div>
  );
}
