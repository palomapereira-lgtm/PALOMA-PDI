import { AuthShell } from "@/components/layout/AuthShell";
import { Card } from "@/components/ui/Card";
import { TextLink } from "@/components/ui/TextLink";
import { useTituloPagina } from "@/hooks/useTituloPagina";

export function CriarConta() {
  useTituloPagina("Criar conta");
  return (
    <AuthShell rodapeLink={{ to: "/farmaceutico/login", texto: "Sou farmacêutico · Entrar" }}>
      <Card className="flex w-full flex-col gap-2 rounded-2xl border-0 p-6">
        <h2 className="text-h3 text-foreground">Criar minha conta</h2>
        <p className="text-body-sm text-muted-foreground">Em construção</p>
      </Card>
      <p className="text-body-sm text-muted-foreground">
        Já tem conta? <TextLink to="/">Entrar</TextLink>
      </p>
    </AuthShell>
  );
}
