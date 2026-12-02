import { AuthShell } from "@/components/layout/AuthShell";
import { FormEntrarPaciente } from "@/features/sessao";
import { useTituloPagina } from "@/hooks/useTituloPagina";

export function Entrar() {
  useTituloPagina("Entrar");
  return (
    <AuthShell rodapeLink={{ to: "/farmaceutico/login", texto: "Sou farmacêutico · Entrar" }}>
      <FormEntrarPaciente />
    </AuthShell>
  );
}
