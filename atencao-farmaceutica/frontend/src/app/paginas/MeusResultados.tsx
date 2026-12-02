import { AvisoDiagnostico } from "@/components/layout/AvisoDiagnostico";
import { ListaMeusResultados } from "@/features/resultados";
import { useTituloPagina } from "@/hooks/useTituloPagina";

export function MeusResultados() {
  useTituloPagina("Meus resultados");
  return (
    <div className="flex flex-col gap-4">
      <h1 className="text-h2 text-foreground">Meus resultados</h1>
      <AvisoDiagnostico />
      <ListaMeusResultados />
    </div>
  );
}
