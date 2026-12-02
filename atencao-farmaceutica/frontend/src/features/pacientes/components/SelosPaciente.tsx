import { Selo } from "@/components/ui/Selo";

type SelosPacienteProps = {
  isCronico: boolean;
  temConta: boolean;
};

/** "Crônico" (se crônico) e "Tem conta no app" / "Sem conta". */
export function SelosPaciente({ isCronico, temConta }: SelosPacienteProps) {
  return (
    <span className="flex flex-wrap gap-2">
      {isCronico && <Selo variant="alerta">Crônico</Selo>}
      {temConta ? <Selo variant="info">Tem conta no app</Selo> : <Selo variant="neutro">Sem conta</Selo>}
    </span>
  );
}
