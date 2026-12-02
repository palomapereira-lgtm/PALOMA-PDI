import { Outlet } from "react-router";
import { AreaPaciente } from "@/components/layout/AreaPaciente";
import { useSessao } from "@/features/sessao";
import { RotaProtegida } from "./RotaProtegida";

/** Rotas do paciente: exige papel paciente e desenha a casca da área. */
export function LayoutPaciente() {
  const { sair } = useSessao();
  return (
    <RotaProtegida papel="paciente" redirecionarPara="/">
      <AreaPaciente onSair={() => void sair()}>
        <Outlet />
      </AreaPaciente>
    </RotaProtegida>
  );
}
