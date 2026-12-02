import { useParams } from "react-router";
import { FichaPaciente as Ficha } from "@/features/pacientes";
import { useTituloPagina } from "@/hooks/useTituloPagina";

export function FichaPaciente() {
  useTituloPagina("Ficha do paciente");
  const { id = "" } = useParams();
  return (
    <div className="mx-auto w-full max-w-4xl p-4 md:p-8">
      <Ficha pacienteId={id} />
    </div>
  );
}
