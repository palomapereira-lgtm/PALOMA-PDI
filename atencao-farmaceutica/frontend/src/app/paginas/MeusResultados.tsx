import { AvisoResultado } from "@/components/layout/AvisoResultado";
import { ListaMeusResultados } from "@/features/resultados";
import { useTituloPagina } from "@/hooks/useTituloPagina";

export function MeusResultados() {
  useTituloPagina("Meus resultados");
  return (
    <div className="flex flex-col gap-5 md:gap-6">
      <div className="flex flex-col gap-1">
        <h1 className="text-h2 text-foreground md:text-h1 md:font-bold">Meus resultados</h1>
        <p className="text-body text-muted-foreground">Do mais recente para o mais antigo.</p>
      </div>
      <AvisoResultado />
      <ListaMeusResultados />
    </div>
  );
}
