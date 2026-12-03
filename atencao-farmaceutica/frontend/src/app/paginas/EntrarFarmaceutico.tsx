import { AuthShell } from "@/components/layout/AuthShell";
import { AvisoDemonstracao, FormEntrarFarmaceutico } from "@/features/sessao";
import { useTituloPagina } from "@/hooks/useTituloPagina";
import { MODO_DEMO } from "@/lib/modoDemo";

export function EntrarFarmaceutico() {
  useTituloPagina("Entrar · Área da farmácia");
  return (
    <AuthShell subtitulo="Área da farmácia">
      {MODO_DEMO && <AvisoDemonstracao />}
      <FormEntrarFarmaceutico />
    </AuthShell>
  );
}
