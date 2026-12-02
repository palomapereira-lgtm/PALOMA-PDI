import { useNavigate, useParams, useSearchParams } from "react-router";
import { enderecoDaAgenda } from "@/features/agenda";
import { FormAtendimento } from "@/features/atendimento";
import { useTituloPagina } from "@/hooks/useTituloPagina";

export function RegistrarResultado() {
  useTituloPagina("Registrar resultado");
  const navigate = useNavigate();
  const { id = "" } = useParams();
  const [parametros] = useSearchParams();
  const agendamentoId = parametros.get("agendamento") ?? undefined;
  const dataAgendamento = parametros.get("data") ?? undefined;

  // Veio da Agenda: volta para o dia da Agenda. Veio da ficha: volta para a ficha.
  function handleTerminar() {
    if (agendamentoId) navigate(dataAgendamento ? enderecoDaAgenda(dataAgendamento) : "/farmaceutico");
    else navigate(`/farmaceutico/pacientes/${id}`);
  }

  return (
    <div className="mx-auto flex w-full max-w-2xl flex-col gap-4 p-4 md:p-8">
      <h1 className="text-h2 text-foreground">Registrar resultado</h1>
      <FormAtendimento
        pacienteId={id}
        agendamentoId={agendamentoId}
        dataAgendamento={dataAgendamento}
        onConcluir={handleTerminar}
        onVoltar={handleTerminar}
      />
    </div>
  );
}
