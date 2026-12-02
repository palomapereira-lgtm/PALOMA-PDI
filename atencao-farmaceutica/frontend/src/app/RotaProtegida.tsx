import type { ReactNode } from "react";
import { Navigate } from "react-router";
import { Button } from "@/components/ui/Button";
import { Carregando } from "@/components/ui/Carregando";
import { useSessao, type Papel } from "@/features/sessao";

type RotaProtegidaProps = {
  papel: Papel;
  redirecionarPara: string;
  children: ReactNode;
};

/** Só mostra a área para quem está logado com o papel certo; senão manda para a tela de entrar. */
export function RotaProtegida({ papel, redirecionarPara, children }: RotaProtegidaProps) {
  const { usuario, isLoading, error, recarregar } = useSessao();

  if (isLoading) {
    return (
      <div className="flex min-h-[calc(100dvh-1.75rem)] items-center justify-center px-4">
        <Carregando />
      </div>
    );
  }

  if (error) {
    return (
      <div className="flex min-h-[calc(100dvh-1.75rem)] flex-col items-center justify-center gap-4 px-4 text-center">
        <p role="alert" className="text-body text-foreground">
          {error}
        </p>
        <Button onClick={() => void recarregar()}>Tentar de novo</Button>
      </div>
    );
  }

  if (usuario?.papel !== papel) return <Navigate to={redirecionarPara} replace />;

  return children;
}
