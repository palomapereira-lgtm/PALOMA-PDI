import { PainelInicio } from "@/features/inicio";
import { useTituloPagina } from "@/hooks/useTituloPagina";

export function Inicio() {
  useTituloPagina("Início");
  return <PainelInicio />;
}
