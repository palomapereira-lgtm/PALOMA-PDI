import { ChevronRight, Plus } from "lucide-react";
import { Link } from "react-router";
import { AvisoDiagnostico } from "@/components/layout/AvisoDiagnostico";
import { Card } from "@/components/ui/Card";
import { TextLink } from "@/components/ui/TextLink";
import { PASSOS, SEM_AGENDAMENTOS, SUBTITULO_INICIO } from "../passos";
import type { DadosInicio } from "../types";
import { CartaoAgendamento } from "./CartaoAgendamento";
import { CartaoExameCarrossel } from "./CartaoExameCarrossel";
import { ListaResultadosRecentes } from "./ListaResultadosRecentes";

type InicioCelularProps = {
  dados: DadosInicio;
  unidade: string;
  endereco: string;
};

/** Tela Início no celular: atalho grande, próximo agendamento, carrossel de exames, resultados e passos. */
export function InicioCelular({ dados, unidade, endereco }: InicioCelularProps) {
  const proximo = dados.agendamentos[0];
  return (
    <div className="flex flex-col gap-6 md:hidden">
      <div>
        <h1 className="text-[22px] leading-tight font-bold text-foreground">Olá, {dados.primeiroNome}</h1>
        <p className="text-body-sm text-muted-foreground">{SUBTITULO_INICIO}</p>
      </div>

      <Link
        to="/agendar"
        className="flex items-center gap-3 rounded-2xl bg-gradient-to-r from-primary to-brand p-4 text-primary-foreground shadow-card focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
      >
        <span className="flex size-11 shrink-0 items-center justify-center rounded-full bg-primary-foreground/20">
          <Plus className="size-6" aria-hidden />
        </span>
        <span className="flex min-w-0 flex-1 flex-col">
          <span className="text-body font-bold">Agendar exame</span>
          <span className="text-body-sm opacity-90">Escolha o exame, o dia e o horário</span>
        </span>
        <ChevronRight className="size-5 shrink-0" aria-hidden />
      </Link>

      <section className="flex flex-col gap-3" aria-labelledby="inicio-celular-proximo">
        <h2 id="inicio-celular-proximo" className="text-h3 text-foreground">
          Próximo agendamento
        </h2>
        {proximo ? (
          <CartaoAgendamento agendamento={proximo} unidade={unidade} />
        ) : (
          <p className="text-body-sm text-muted-foreground">{SEM_AGENDAMENTOS}</p>
        )}
      </section>

      <section className="flex flex-col gap-3" aria-labelledby="inicio-celular-exames">
        <h2 id="inicio-celular-exames" className="text-h3 text-foreground">
          Exames disponíveis
        </h2>
        {dados.exames.length === 0 ? (
          <p className="text-body-sm text-muted-foreground">Nenhum exame disponível no momento.</p>
        ) : (
          <ul className="-mx-4 flex snap-x snap-mandatory gap-3 overflow-x-auto px-4 pb-1">
            {dados.exames.map((exame) => (
              <CartaoExameCarrossel key={exame.id} exame={exame} isParcial={dados.exames.length > 1} />
            ))}
          </ul>
        )}
      </section>

      <section className="flex flex-col gap-3" aria-labelledby="inicio-celular-resultados">
        <div className="flex items-center justify-between gap-2">
          <h2 id="inicio-celular-resultados" className="text-h3 text-foreground">
            Meus resultados
          </h2>
          <TextLink to="/meus-resultados" className="text-body-sm">
            Ver todos
          </TextLink>
        </div>
        <ListaResultadosRecentes resultados={dados.resultados} />
        <AvisoDiagnostico />
      </section>

      <section className="flex flex-col gap-3" aria-labelledby="inicio-celular-passos">
        <h2 id="inicio-celular-passos" className="text-h3 text-foreground">
          Como funciona
        </h2>
        <ol className="grid grid-cols-3 gap-2">
          {PASSOS.map((passo, indice) => (
            <li key={passo}>
              <Card className="flex h-full flex-col items-center gap-2 border-0 p-2 text-center">
                <span className="flex size-8 items-center justify-center rounded-full bg-secondary text-body-sm font-bold text-secondary-foreground">
                  {indice + 1}
                </span>
                <span className="text-label text-foreground">{passo}</span>
              </Card>
            </li>
          ))}
        </ol>
      </section>

      <p className="text-center text-label text-muted-foreground">
        por Radar Saúde{endereco ? ` · ${endereco}` : ""}
      </p>
    </div>
  );
}
