import { FileText } from "lucide-react";
import { useState } from "react";
import { Button } from "@/components/ui/Button";
import { Carregando } from "@/components/ui/Carregando";
import { Declaracao } from "@/features/comprovante";
import { useMeusResultados } from "../hooks/useMeusResultados";
import { ErroAoCarregar } from "@/components/ui/ErroAoCarregar";
import { ResultadoItem } from "./ResultadoItem";

/** Histórico completo de resultados, cada um com o botão "Ver comprovante". */
export function ListaMeusResultados() {
  const { data, isLoading, error, recarregar } = useMeusResultados();
  const [comprovanteAberto, setComprovanteAberto] = useState<string | null>(null);

  if (isLoading) return <Carregando texto="Carregando seus resultados…" />;
  if (error) return <ErroAoCarregar mensagem={error} onTentarDeNovo={recarregar} />;
  if (!data || data.length === 0) {
    return <p className="text-body-sm text-muted-foreground">Seus resultados aparecem aqui depois do exame.</p>;
  }

  return (
    <>
      <ul className="grid gap-3 md:grid-cols-2 md:gap-4">
        {data.map((resultado) => (
          <ResultadoItem key={resultado.id} resultado={resultado}>
            <Button
              variant="secondary"
              size="sm"
              onClick={() => setComprovanteAberto(resultado.id)}
              aria-label={`Ver comprovante do exame ${resultado.exame.nome}`}
            >
              <FileText className="size-4" aria-hidden />
              Ver comprovante
            </Button>
          </ResultadoItem>
        ))}
      </ul>
      {comprovanteAberto && (
        <Declaracao
          origem="paciente"
          atendimentoId={comprovanteAberto}
          onFechar={() => setComprovanteAberto(null)}
        />
      )}
    </>
  );
}
