import { AuthShell } from "@/components/layout/AuthShell";
import { FormCriarConta } from "@/features/conta";
import { useTituloPagina } from "@/hooks/useTituloPagina";

export function CriarConta() {
  useTituloPagina("Criar conta");
  return (
    <AuthShell rodapeLink={{ to: "/farmaceutico/login", texto: "Sou farmacêutico · Entrar" }}>
      <FormCriarConta />
    </AuthShell>
  );
}
