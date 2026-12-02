import { Outlet } from "react-router";
import { AreaFarmacia } from "@/components/layout/AreaFarmacia";
import { useSessao } from "@/features/sessao";
import { RotaProtegida } from "./RotaProtegida";

/** Rotas da farmácia: exige papel farmacêutico e desenha a casca da área. */
export function LayoutFarmacia() {
  const { sair } = useSessao();
  return (
    <RotaProtegida papel="farmaceutico" redirecionarPara="/farmaceutico/login">
      <AreaFarmacia onSair={() => void sair()}>
        <Outlet />
      </AreaFarmacia>
    </RotaProtegida>
  );
}
