import { ResultadoItem, type ResultadoResumo } from "@/features/resultados";

type ListaResultadosRecentesProps = { resultados: ResultadoResumo[] };

/** Os 3 últimos resultados, ou o aviso de que ainda não há nenhum. */
export function ListaResultadosRecentes({ resultados }: ListaResultadosRecentesProps) {
  if (resultados.length === 0) {
    return <p className="text-body-sm text-muted-foreground">Seus resultados aparecem aqui depois do exame.</p>;
  }
  return (
    <ul className="flex flex-col gap-3">
      {resultados.map((resultado) => (
        <ResultadoItem key={resultado.id} resultado={resultado} />
      ))}
    </ul>
  );
}
