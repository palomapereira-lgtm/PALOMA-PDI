import { PainelIndicadores } from "@/features/painel";
import { useTituloPagina } from "@/hooks/useTituloPagina";

export function Painel() {
  useTituloPagina("Painel");
  return (
    <div className="mx-auto w-full max-w-5xl p-4 md:p-8">
      <PainelIndicadores />
    </div>
  );
}
