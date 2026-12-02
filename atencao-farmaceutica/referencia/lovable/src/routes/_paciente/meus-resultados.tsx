import { createFileRoute } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { APP_TITLE } from "@/config/loja";
import { meusResultados } from "@/lib/paciente-dados";
import { AvisoDiagnostico } from "@/components/AvisoDiagnostico";
import { ResultadoItem } from "@/components/ResultadoItem";

export const Route = createFileRoute("/_paciente/meus-resultados")({
  head: () => ({ meta: [
    { title: `Meus resultados · ${APP_TITLE}` }, { name: "description", content: "Histórico dos seus resultados de exames." },
    { property: "og:title", content: `Meus resultados · ${APP_TITLE}` }, { property: "og:description", content: "Histórico dos seus resultados de exames." },
  ] }),
  component: Resultados,
});

function Resultados() {
  const { data, isLoading } = useQuery({ queryKey: ["paciente", "resultados"], queryFn: () => meusResultados() });
  return (
    <div className="flex flex-col gap-4">
      <h1 className="text-h2 text-foreground">Meus resultados</h1>
      <AvisoDiagnostico />
      {isLoading ? <p className="text-body text-muted-foreground">Carregando…</p>
        : !data?.length ? <p className="text-body-sm text-muted-foreground">Seus resultados aparecem aqui depois do exame.</p>
        : <ul className="flex flex-col gap-3">{data.map((r) => <ResultadoItem key={r.id} r={r} comprovante />)}</ul>}
    </div>
  );
}
