import { ResultadoItem, type ResultadoResumo } from "@/features/resultados";

type ListaResultadosRecentesProps = { resultados: ResultadoResumo[] };

/** Os 3 últimos resultados (3 lado a lado no computador), ou o aviso de que ainda não há nenhum. */
export function ListaResultadosRecentes({ resultados }: ListaResultadosRecentesProps) {
  if (resultados.length === 0) {
    return <p className="text-body-sm text-muted-foreground">Seus resultados aparecem aqui depois do exame.</p>;
  }
  return (
    <ul className="grid gap-3 md:grid-cols-3 md:gap-4">
      {resultados.map((resultado) => (
        <ResultadoItem key={resultado.id} resultado={resultado} />
      ))}
    </ul>
  );
}
