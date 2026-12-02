import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { formatarData } from "@/lib/formato";

type EtapaConfirmarProps = {
  nomeExame: string;
  orientacao: string | null;
  dia: string;
  hora: string;
  unidade: string;
  endereco: string;
  isSalvando: boolean;
  onVoltar: () => void;
  onConfirmar: () => void;
};

/** Etapa 3 — "Confirme seu agendamento": resumo e botão de confirmar. */
export function EtapaConfirmar({
  nomeExame,
  orientacao,
  dia,
  hora,
  unidade,
  endereco,
  isSalvando,
  onVoltar,
  onConfirmar,
}: EtapaConfirmarProps) {
  const linhas: ReadonlyArray<readonly [string, string]> = [
    ["Exame", nomeExame],
    ["Data", formatarData(dia)],
    ["Horário", hora],
    ["Unidade", unidade],
    ["Endereço", endereco],
  ];

  return (
    <section className="flex flex-col gap-4" aria-labelledby="etapa-confirmar-titulo">
      <h2 id="etapa-confirmar-titulo" tabIndex={-1} className="text-h3 text-foreground outline-none">
        Confirme seu agendamento
      </h2>
      <Card className="flex flex-col gap-3 p-4">
        <dl className="grid gap-3 text-body">
          {linhas.map(([rotulo, valor]) => (
            <div key={rotulo} className="flex flex-wrap justify-between gap-x-4 gap-y-1">
              <dt className="text-muted-foreground">{rotulo}</dt>
              <dd className="min-w-0 font-medium break-words text-foreground">{valor}</dd>
            </div>
          ))}
        </dl>
        {orientacao && (
          <p className="rounded-md bg-muted px-3 py-2 text-body-sm text-muted-foreground">{orientacao}</p>
        )}
      </Card>
      <div className="flex gap-2">
        <Button variant="secondary" className="flex-1" onClick={onVoltar} disabled={isSalvando}>
          Voltar
        </Button>
        <Button className="flex-1" onClick={onConfirmar} disabled={isSalvando}>
          Confirmar agendamento
        </Button>
      </div>
    </section>
  );
}
