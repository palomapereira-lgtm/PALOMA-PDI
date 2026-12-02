import { AuthShell } from "@/components/layout/AuthShell";
import { FormEntrarFarmaceutico } from "@/features/sessao";
import { useTituloPagina } from "@/hooks/useTituloPagina";

export function EntrarFarmaceutico() {
  useTituloPagina("Entrar · Área da farmácia");
  return (
    <AuthShell subtitulo="Área da farmácia">
      <FormEntrarFarmaceutico />
    </AuthShell>
  );
}
