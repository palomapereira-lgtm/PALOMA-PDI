import { AuthShell } from "@/components/layout/AuthShell";
import { FormCriarConta } from "@/features/conta";
import { AvisoDemonstracao } from "@/features/sessao";
import { useTituloPagina } from "@/hooks/useTituloPagina";
import { MODO_DEMO } from "@/lib/modoDemo";

export function CriarConta() {
  useTituloPagina("Criar conta");
  return (
    <AuthShell rodapeLink={{ to: "/farmaceutico/login", texto: "Sou farmacêutico · Entrar" }}>
      {MODO_DEMO && <AvisoDemonstracao comAtalhos={false} />}
      <FormCriarConta />
    </AuthShell>
  );
}
