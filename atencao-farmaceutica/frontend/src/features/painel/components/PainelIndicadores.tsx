import { Card } from "@/components/ui/Card";
import { Carregando } from "@/components/ui/Carregando";
import { usePainel } from "../hooks/usePainel";
import { CartoesPainel } from "./CartoesPainel";
import { ErroAoCarregar } from "@/components/ui/ErroAoCarregar";
import { FiltroPeriodo } from "./FiltroPeriodo";
import { GraficoExames } from "./GraficoExames";

/** Tela do Painel: filtro de período, cartões e gráfico de barras. */
export function PainelIndicadores() {
  const { periodo, setPeriodo, dados, isLoading, error, recarregar } = usePainel();

  return (
    <div className="flex flex-col gap-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="text-h2 text-foreground">Painel</h1>
        <FiltroPeriodo periodo={periodo} onMudar={setPeriodo} />
      </div>
      {error && <ErroAoCarregar mensagem={error} onTentarDeNovo={recarregar} />}
      <CartoesPainel dados={dados} />
      {dados && <GraficoExames grafico={dados.grafico} />}
      {isLoading && (
        <Card className="flex h-80 items-center justify-center p-5">
          <Carregando />
        </Card>
      )}
    </div>
  );
}
