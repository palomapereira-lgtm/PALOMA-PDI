import { AuthShell } from "@/components/layout/AuthShell";
import { AvisoDemonstracao, FormEntrarPaciente } from "@/features/sessao";
import { useTituloPagina } from "@/hooks/useTituloPagina";
import { MODO_DEMO } from "@/lib/modoDemo";

export function Entrar() {
  useTituloPagina("Entrar");
  return (
    <AuthShell rodapeLink={{ to: "/farmaceutico/login", texto: "Sou farmacêutico · Entrar" }}>
      {MODO_DEMO && <AvisoDemonstracao />}
      <FormEntrarPaciente />
    </AuthShell>
  );
}
