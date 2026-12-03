import { CheckCircle2 } from "lucide-react";
import { useEffect, useRef } from "react";
import { ButtonLink } from "@/components/ui/ButtonLink";
import { Card } from "@/components/ui/Card";
import { formatarData, formatarHora } from "@/lib/formato";
import type { AgendamentoCriado } from "../types";

type AgendamentoConcluidoProps = {
  agendamento: AgendamentoCriado;
  unidade: string;
  endereco: string;
};

/** Tela de sucesso: "Exame agendado!". */
export function AgendamentoConcluido({ agendamento, unidade, endereco }: AgendamentoConcluidoProps) {
  const tituloRef = useRef<HTMLHeadingElement>(null);
  useEffect(() => {
    tituloRef.current?.focus();
  }, []);

  const { exame, data, hora } = agendamento;
  return (
    <Card className="mx-auto flex w-full max-w-md flex-col items-center gap-4 rounded-2xl p-6 text-center">
      <CheckCircle2 className="size-12 text-brand" aria-hidden />
      <h1 ref={tituloRef} tabIndex={-1} className="text-h2 font-bold text-foreground outline-none">
        Exame agendado!
      </h1>
      <p className="text-body text-foreground">
        {exame.nome} · {formatarData(data)} às {formatarHora(hora)}
      </p>
      <p className="text-body-sm text-muted-foreground">
        {unidade} · {endereco}
      </p>
      {exame.orientacao && (
        <p className="rounded-xl bg-secondary px-3 py-2 text-body-sm text-foreground">{exame.orientacao}</p>
      )}
      <ButtonLink to="/inicio" size="lg" className="w-full rounded-xl font-bold">
        Voltar ao início
      </ButtonLink>
    </Card>
  );
}
