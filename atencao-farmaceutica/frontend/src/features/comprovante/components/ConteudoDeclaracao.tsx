import { AvisoDiagnostico } from "@/components/layout/AvisoDiagnostico";
import { ORIENTACAO_RESULTADO } from "@/components/layout/AvisoResultado";
import { LogoBandeira } from "@/components/layout/LogoBandeira";
import { Card } from "@/components/ui/Card";
import { formatarData, formatarDataHora, formatarValor } from "@/lib/formato";
import { ROTULO_INDICACAO, textoFaixa } from "@/lib/referencia";
import { casasDoValor } from "../casasDoValor";
import type { DadosComprovante } from "../types";
import { LinhaDeclaracao } from "./LinhaDeclaracao";

type ConteudoDeclaracaoProps = {
  dados: DadosComprovante;
  tituloId: string;
};

/** A folha da "Declaração de Serviço Farmacêutico". */
export function ConteudoDeclaracao({ dados, tituloId }: ConteudoDeclaracaoProps) {
  const { loja, paciente, servico, farmaceutico } = dados;
  const resultado = `${formatarValor(servico.valorResultado, casasDoValor(servico.valorResultado))} ${servico.unidade}`;
  const referencia = servico.referencia
    ? [textoFaixa(servico.referencia, servico.unidade), servico.referencia.nota].filter(Boolean).join(" · ")
    : null;

  return (
    <Card className="flex flex-col gap-5 p-6 print:border-0 print:p-0 print:shadow-none">
      <header className="flex flex-col gap-2 border-b border-border pb-4">
        <LogoBandeira nome={loja.bandeira} logoUrl={loja.logoUrl} size="lg" className="self-start" />
        <span className="text-body font-medium text-foreground">
          {loja.bandeira} · {loja.nome}
        </span>
        <span className="text-body-sm text-muted-foreground">{loja.endereco}</span>
      </header>

      <h1 id={tituloId} className="text-h2 text-foreground">
        Declaração de Serviço Farmacêutico
      </h1>

      <section className="flex flex-col gap-2">
        <h2 className="text-h3 text-foreground">Paciente</h2>
        <dl className="flex flex-col gap-2">
          <LinhaDeclaracao rotulo="Nome" valor={paciente.nome} />
          <LinhaDeclaracao rotulo="CPF" valor={paciente.cpfMascarado} />
          <LinhaDeclaracao rotulo="Data de nascimento" valor={formatarData(paciente.nascimento)} />
        </dl>
      </section>

      <section className="flex flex-col gap-2">
        <h2 className="text-h3 text-foreground">Serviço</h2>
        <dl className="flex flex-col gap-2">
          <LinhaDeclaracao rotulo="Serviço" valor={servico.descricao} />
          <LinhaDeclaracao rotulo="Exame" valor={servico.exame} />
          <LinhaDeclaracao rotulo="Resultado" valor={resultado} />
          {referencia && <LinhaDeclaracao rotulo="Referência" valor={referencia} />}
          {servico.indicacao && (
            <LinhaDeclaracao rotulo="Indicação" valor={ROTULO_INDICACAO[servico.indicacao]} />
          )}
          <LinhaDeclaracao rotulo="Data e hora da realização" valor={formatarDataHora(servico.realizadoEm)} />
          {servico.observacao && <LinhaDeclaracao rotulo="Observação" valor={servico.observacao} />}
        </dl>
      </section>

      <section className="flex flex-col gap-2">
        <h2 className="text-h3 text-foreground">Farmacêutico responsável</h2>
        <dl className="flex flex-col gap-2">
          <LinhaDeclaracao rotulo="Nome" valor={farmaceutico.nome} />
          <LinhaDeclaracao rotulo="Registro" valor={farmaceutico.registro} />
        </dl>
      </section>

      <div className="flex flex-col gap-2">
        <AvisoDiagnostico className="border border-border py-3 text-center text-body-sm font-bold" />
        <p className="text-center text-body-sm font-bold text-foreground">{ORIENTACAO_RESULTADO}</p>
      </div>

      <footer className="border-t border-border pt-3 text-center text-label text-muted-foreground">
        Versão de teste — dados fictícios · por Radar Saúde
      </footer>
    </Card>
  );
}
