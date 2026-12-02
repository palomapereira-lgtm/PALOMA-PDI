import { CircleAlert } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";

type ErroAoCarregarProps = {
  mensagem: string;
  onTentarDeNovo: () => void;
};

/** Falha ao buscar os dados da loja, com a ação de tentar de novo. */
export function ErroAoCarregar({ mensagem, onTentarDeNovo }: ErroAoCarregarProps) {
  return (
    <Card role="alert" className="flex flex-col items-start gap-3 p-4">
      <p className="flex items-center gap-2 text-body text-foreground">
        <CircleAlert className="size-5 shrink-0 text-destructive" aria-hidden />
        {mensagem}
      </p>
      <Button size="sm" variant="secondary" onClick={onTentarDeNovo}>
        Tentar de novo
      </Button>
    </Card>
  );
}
