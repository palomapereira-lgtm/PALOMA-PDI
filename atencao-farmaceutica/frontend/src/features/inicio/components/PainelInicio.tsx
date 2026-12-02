import { Carregando } from "@/components/ui/Carregando";
import { enderecoDaLoja, useLojaAtual } from "@/features/loja";
import { useInicio } from "../hooks/useInicio";
import { FalhaAoCarregar } from "./FalhaAoCarregar";
import { InicioCelular } from "./InicioCelular";
import { InicioComputador } from "./InicioComputador";

/** Tela Início do paciente: busca os dados e escolhe o arranjo de celular ou de computador. */
export function PainelInicio() {
  const { data, isLoading, error, recarregar } = useInicio();
  const { loja } = useLojaAtual();

  if (error) return <FalhaAoCarregar mensagem={error} onTentarDeNovo={recarregar} />;
  if (isLoading || !data) return <Carregando />;

  const unidade = loja?.nome ?? "";
  return (
    <>
      <InicioCelular dados={data} unidade={unidade} endereco={loja ? enderecoDaLoja(loja) : ""} />
      <InicioComputador dados={data} unidade={unidade} />
    </>
  );
}
