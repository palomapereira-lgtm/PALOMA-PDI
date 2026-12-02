import { RotateCw } from "lucide-react";
import { Button } from "@/components/ui/Button";

type FalhaAoCarregarProps = {
  mensagem: string;
  onTentarDeNovo: () => void;
};

/** Erro de carregamento com a ação de tentar de novo. */
export function FalhaAoCarregar({ mensagem, onTentarDeNovo }: FalhaAoCarregarProps) {
  return (
    <div role="alert" className="flex flex-col items-start gap-3 rounded-md bg-warning px-4 py-3">
      <p className="text-body-sm text-warning-foreground">{mensagem}</p>
      <Button variant="outline" size="sm" onClick={onTentarDeNovo}>
        <RotateCw className="size-4" aria-hidden />
        Tentar de novo
      </Button>
    </div>
  );
}
