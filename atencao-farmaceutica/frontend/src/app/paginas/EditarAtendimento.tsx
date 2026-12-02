import { useNavigate, useParams } from "react-router";
import { FormAtendimento } from "@/features/atendimento";
import { useTituloPagina } from "@/hooks/useTituloPagina";

export function EditarAtendimento() {
  useTituloPagina("Editar atendimento");
  const navigate = useNavigate();
  const { id = "", atendimentoId = "" } = useParams();

  function handleTerminar() {
    navigate(`/farmaceutico/pacientes/${id}`);
  }

  return (
    <div className="mx-auto flex w-full max-w-2xl flex-col gap-4 p-4 md:p-8">
      <h1 className="text-h2 text-foreground">Editar atendimento</h1>
      <FormAtendimento pacienteId={id} atendimentoId={atendimentoId} onConcluir={handleTerminar} onVoltar={handleTerminar} />
    </div>
  );
}
