import { PainelDivulgacao } from "@/features/divulgar";
import { useTituloPagina } from "@/hooks/useTituloPagina";

export function Divulgar() {
  useTituloPagina("Divulgar");
  return (
    <div className="mx-auto w-full max-w-5xl p-4 md:p-8">
      <PainelDivulgacao />
    </div>
  );
}
